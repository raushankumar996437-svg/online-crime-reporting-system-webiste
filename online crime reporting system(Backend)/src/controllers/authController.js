// src/controllers/authController.js
const bcrypt         = require('bcryptjs');
const mongoose       = require('mongoose');
const passport       = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const OTP            = require('../models/OTP');
const { generateToken } = require('../utils/jwt');

const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000));

// Passport Google Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const db = mongoose.connection.db;
      const email = profile.emails[0].value;
      let citizen = await db.collection('citizens').findOne({ email: email.toLowerCase() });

      if (!citizen) {
        const count = await db.collection('citizens').countDocuments();
        const year = new Date().getFullYear();
        const newCitizen = {
          firstName: profile.name.givenName,
          lastName: profile.name.familyName || '',
          email: email.toLowerCase(),
          mobile: '',
          password: '',
          aadhaar: '',
          state: '',
          citizenId: `CIT-${year}-${String(count + 1).padStart(6, '0')}`,
          isVerified: true,
          isActive: true,
          lastLogin: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
          googleId: profile.id
        };
        const result = await db.collection('citizens').insertOne(newCitizen);
        newCitizen._id = result.insertedId;
        citizen = newCitizen;
      } else {
        await db.collection('citizens').updateOne(
          { _id: citizen._id },
          { $set: { lastLogin: new Date(), googleId: profile.id } }
        );
      }

      done(null, citizen);
    } catch (err) {
      done(err, null);
    }
  }));
}

passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
  try {
    const db = mongoose.connection.db;
    const citizen = await db.collection('citizens').findOne({ _id: new mongoose.Types.ObjectId(id) });
    done(null, citizen);
  } catch (err) {
    done(err, null);
  }
});

const googleAuth = passport.authenticate('google', { scope: ['profile', 'email'] });

const googleAuthCallback = (req, res) => {
  const token = generateToken(req.user._id, 'citizen');
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/google/callback?token=${token}`);
};

// ══════════════════════════════════════════════
//  CITIZEN AUTH
// ══════════════════════════════════════════════

const citizenRegister = async (req, res) => {
  try {
    console.log('Registration attempt:', {
      firstName: req.body.firstName,
      email: req.body.email,
      mobile: req.body.mobile ? req.body.mobile.length : 0,
      hasPassword: !!req.body.password
    });

    const { firstName, lastName, email, mobile, password, aadhaar, state } = req.body;

    if (!firstName || !email || !mobile || !password) {
      console.log('Missing required fields');
      return res.status(400).json({ success: false, message: 'Please fill all required fields' });
    }

    const db = mongoose.connection.db;
    const existing = await db.collection('citizens').findOne({ email: email.toLowerCase() });
    if (existing) {
      console.log('Email already exists:', email);
      return res.status(400).json({ success: false, message: 'Email already registered. Please login.' });
    }

    const lastCitizen = await db.collection('citizens').findOne({}, { sort: { citizenId: -1 } });
    let nextNumber = 1;
    if (lastCitizen && lastCitizen.citizenId) {
      const match = lastCitizen.citizenId.match(/CIT-\d{4}-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    const year = new Date().getFullYear();
    const citizenId = `CIT-${year}-${String(nextNumber).padStart(6, '0')}`;
    console.log('Generated citizenId:', citizenId);

    const salt   = await bcrypt.genSalt(12);
    const hashed = await bcrypt.hash(password, salt);
    console.log('Password hashed successfully');

    const newCitizen = {
      firstName:  firstName.trim(),
      lastName:   (lastName || '').trim(),
      email:      email.toLowerCase().trim(),
      mobile:     mobile.replace(/\D/g, ''),
      password:   hashed,
      aadhaar:    aadhaar || '',
      state:      state   || '',
      citizenId:  citizenId,
      isVerified: false,
      isActive:   true,
      lastLogin:  new Date(),
      createdAt:  new Date(),
      updatedAt:  new Date()
    };

    console.log('Inserting citizen:', newCitizen.citizenId);
    const result    = await db.collection('citizens').insertOne(newCitizen);
    console.log('Citizen inserted with ID:', result.insertedId);

    const token = generateToken(result.insertedId, 'citizen');

    res.status(201).json({
      success: true,
      token,
      user: {
        _id:        result.insertedId,
        citizenId:  newCitizen.citizenId,
        firstName:  newCitizen.firstName,
        lastName:   newCitizen.lastName,
        email:      newCitizen.email,
        mobile:     newCitizen.mobile,
        state:      newCitizen.state,
        isVerified: false,
        role:       'citizen'
      }
    });
  } catch (err) {
    console.error('Register error:', err.message);
    console.error('Register stack:', err.stack);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

const citizenLogin = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const citizen = await db.collection('citizens').findOne({ email: email.toLowerCase().trim() });
    if (!citizen) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!citizen.isActive) {
      return res.status(403).json({ success: false, message: 'Account deactivated. Contact support.' });
    }

    const isMatch = await bcrypt.compare(password, citizen.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    await db.collection('citizens').updateOne(
      { _id: citizen._id },
      { $set: { lastLogin: new Date() } }
    );

    const token = generateToken(citizen._id, 'citizen');

    res.json({
      success: true,
      token,
      user: {
        _id:        citizen._id,
        citizenId:  citizen.citizenId,
        firstName:  citizen.firstName,
        lastName:   citizen.lastName,
        email:      citizen.email,
        mobile:     citizen.mobile,
        state:      citizen.state,
        isVerified: citizen.isVerified,
        role:       'citizen'
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

const citizenForgotPassword = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const { email } = req.body;

    const citizen = await db.collection('citizens').findOne({ email: email.toLowerCase() });
    if (!citizen) {
      return res.status(404).json({ success: false, message: 'No account found with this email' });
    }

    const otp = generateOTP();
    await OTP.deleteMany({ email: email.toLowerCase(), type: 'password_reset', userType: 'citizen' });
    await OTP.create({ email: email.toLowerCase(), otp, type: 'password_reset', userType: 'citizen' });

    console.log(`OTP for ${email}: ${otp}`);

    res.json({
      success: true,
      message: 'OTP sent to registered email',
      otp,
      email:  email.replace(/(.{3}).+(@.+)/, '$1***$2')
    });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.status(500).json({ success: false, message: 'Failed. Please try again.' });
  }
};

const citizenVerifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const record = await OTP.findOne({
      email: email.toLowerCase(),
      otp,
      type: 'password_reset',
      userType: 'citizen',
      isUsed: false
    });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
    record.isUsed = true;
    await record.save();
    res.json({ success: true, message: 'OTP verified successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
};

const citizenResetPassword = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const { email, otp, password } = req.body;

    const record = await OTP.findOne({
      email: email.toLowerCase(),
      otp,
      type: 'password_reset',
      userType: 'citizen',
      isUsed: true
    });
    if (!record) {
      return res.status(400).json({ success: false, message: 'OTP not verified. Please verify first.' });
    }

    const salt   = await bcrypt.genSalt(12);
    const hashed = await bcrypt.hash(password, salt);

    await db.collection('citizens').updateOne(
      { email: email.toLowerCase() },
      { $set: { password: hashed, updatedAt: new Date() } }
    );
    await OTP.deleteMany({ email: email.toLowerCase(), type: 'password_reset', userType: 'citizen' });

    res.json({ success: true, message: 'Password reset successfully. Please login.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Reset failed. Please try again.' });
  }
};

const getCitizenProfile = async (req, res) => {
  try {
    if (!req.citizen) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    res.json({ success: true, data: req.citizen });
  } catch (err) {
    console.error('Get citizen profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

// ══════════════════════════════════════════════
//  OFFICER / ADMIN AUTH
// ══════════════════════════════════════════════

// POST /api/auth/officer/login
const officerLogin = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const { badgeId, password } = req.body;

    if (!badgeId || !password) {
      return res.status(400).json({ success: false, message: 'Badge ID and password required' });
    }

    // ✅ FIX: Case-insensitive BadgeId search — previously toUpperCase() caused mismatch
    // if MongoDB had data stored in different case (e.g. from seeder)
    const officer = await db.collection('officers').findOne({
      badgeId: { $regex: new RegExp(`^${badgeId.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });

    if (!officer) {
      console.log('Officer not found for badgeId:', badgeId);
      return res.status(401).json({ success: false, message: 'Invalid Badge ID or password' });
    }
    if (!officer.isActive) {
      return res.status(403).json({ success: false, message: 'Officer account deactivated.' });
    }

    const isMatch = await bcrypt.compare(password, officer.password);
    if (!isMatch) {
      console.log('Password mismatch for officer:', badgeId);
      return res.status(401).json({ success: false, message: 'Invalid Badge ID or password' });
    }

    await db.collection('officers').updateOne(
      { _id: officer._id },
      { $set: { lastLogin: new Date(), status: 'On Duty' } }
    );

    const token = generateToken(officer._id, 'officer');

    res.json({
      success: true,
      token,
      user: {
        _id:        officer._id,
        badgeId:    officer.badgeId,
        name:       officer.name,
        email:      officer.email,
        rank:       officer.rank,
        department: officer.department,
        station:    officer.station,
        status:     'On Duty',
        role:       officer.role || 'officer'
      }
    });
  } catch (err) {
    console.error('Officer login error:', err.message);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

// POST /api/auth/officer/register
const officerRegister = async (req, res) => {
  try {
    const {
      name, email, badgeId, password,
      rank, department, station, jurisdiction, mobile, role
    } = req.body;

    if (!name || !email || !badgeId || !password || !rank || !department) {
      return res.status(400).json({ success: false, message: 'All required officer fields must be provided' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedBadge  = badgeId.toUpperCase().trim();
    const db = mongoose.connection.db;

    const existing = await db.collection('officers').findOne({
      $or: [
        { email: normalizedEmail },
        // ✅ FIX: Case-insensitive check for duplicate badge during registration too
        { badgeId: { $regex: new RegExp(`^${normalizedBadge.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } }
      ]
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Officer with this email or badge ID already exists' });
    }

    const officerCount = await db.collection('officers').countDocuments();

    // ✅ First officer EVER => automatically admin, no restriction
    // Subsequent officers with role=admin are blocked (public registration)
    if (officerCount > 0 && role === 'admin') {
      return res.status(403).json({ success: false, message: 'New admin registration is not allowed publicly' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newOfficer = {
      name:        name.trim(),
      email:       normalizedEmail,
      badgeId:     normalizedBadge,
      password:    hashedPassword,
      rank,
      department,
      station:     station ? station.trim() : '',
      jurisdiction: jurisdiction ? jurisdiction.trim() : '',
      mobile:      mobile ? mobile.replace(/\D/g, '') : '',
      role:        officerCount === 0 ? 'admin' : (role || 'officer'),
      status:      'Off Duty',
      isActive:    true,
      lastLogin:   new Date(),
      createdAt:   new Date(),
      updatedAt:   new Date()
    };

    const result = await db.collection('officers').insertOne(newOfficer);
    newOfficer._id = result.insertedId;

    const token = generateToken(newOfficer._id, 'officer');

    res.status(201).json({
      success: true,
      token,
      user: {
        _id:        newOfficer._id,
        badgeId:    newOfficer.badgeId,
        name:       newOfficer.name,
        email:      newOfficer.email,
        rank:       newOfficer.rank,
        department: newOfficer.department,
        station:    newOfficer.station,
        status:     newOfficer.status,
        role:       newOfficer.role
      }
    });
  } catch (err) {
    console.error('Officer register error:', err.message);
    res.status(500).json({ success: false, message: 'Officer registration failed. Please try again.' });
  }
};

const officerForgotPassword = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const { email } = req.body;

    const officer = await db.collection('officers').findOne({ email: email.toLowerCase() });
    if (!officer) {
      return res.status(404).json({ success: false, message: 'No officer account found with this email' });
    }

    const otp = generateOTP();
    await OTP.deleteMany({ email: email.toLowerCase(), type: 'password_reset', userType: 'officer' });
    await OTP.create({ email: email.toLowerCase(), otp, type: 'password_reset', userType: 'officer' });

    console.log(`Officer OTP for ${email}: ${otp}`);

    res.json({
      success: true,
      message: 'OTP sent to registered email',
      otp,
      email: email.replace(/(.{3}).+(@.+)/, '$1***$2')
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed. Please try again.' });
  }
};

const officerVerifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const record = await OTP.findOne({
      email: email.toLowerCase(),
      otp,
      type: 'password_reset',
      userType: 'officer',
      isUsed: false
    });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
    record.isUsed = true;
    await record.save();
    res.json({ success: true, message: 'OTP verified' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
};

const officerResetPassword = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const { email, otp, password } = req.body;

    const record = await OTP.findOne({
      email: email.toLowerCase(),
      otp,
      type: 'password_reset',
      userType: 'officer',
      isUsed: true
    });
    if (!record) {
      return res.status(400).json({ success: false, message: 'OTP not verified' });
    }

    const salt   = await bcrypt.genSalt(12);
    const hashed = await bcrypt.hash(password, salt);

    await db.collection('officers').updateOne(
      { email: email.toLowerCase() },
      { $set: { password: hashed, updatedAt: new Date() } }
    );
    await OTP.deleteMany({ email: email.toLowerCase(), type: 'password_reset', userType: 'officer' });

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Reset failed. Please try again.' });
  }
};

const getOfficerProfile = async (req, res) => {
  try {
    if (!req.officer) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    res.json({ success: true, data: req.officer });
  } catch (err) {
    console.error('Get officer profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

module.exports = {
  citizenRegister,
  citizenLogin,
  citizenForgotPassword,
  citizenVerifyOTP,
  citizenResetPassword,
  getCitizenProfile,
  officerLogin,
  officerRegister,
  officerForgotPassword,
  officerVerifyOTP,
  officerResetPassword,
  getOfficerProfile,
  googleAuth,
  googleAuthCallback
};
