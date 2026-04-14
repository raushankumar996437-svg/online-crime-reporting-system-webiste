// src/models/Citizen.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const citizenSchema = new mongoose.Schema({
  firstName: {
    type: String, required: [true, 'First name is required'], trim: true, maxlength: 50
  },
  lastName: {
    type: String, required: [true, 'Last name is required'], trim: true, maxlength: 50
  },
  email: {
    type: String, required: [true, 'Email is required'],
    unique: true, lowercase: true, trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  mobile: {
    type: String, required: [true, 'Mobile number is required'],
    match: [/^[6-9]\d{9}$/, 'Please enter a valid Indian mobile number']
  },
  password: {
    type: String, required: [true, 'Password is required'],
    minlength: 6, select: false
  },
  aadhaar: {
    type: String, select: false,
    match: [/^\d{4}\s\d{4}\s\d{4}$/, 'Invalid Aadhaar format']
  },
  state: { type: String, trim: true },
  address: { type: String, trim: true },
  profilePhoto: { type: String, default: null },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  citizenId: { type: String, unique: true },
  otp: { type: String, select: false },
  otpExpire: { type: Date, select: false },
  passwordResetOtp: { type: String, select: false },
  passwordResetExpire: { type: Date, select: false },
  lastLogin: { type: Date },
  loginHistory: [{
    ip: String, device: String, loginAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// Auto-generate citizenId
citizenSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Citizen').countDocuments();
    this.citizenId = `CIT-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
  }
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

citizenSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

citizenSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password; delete obj.aadhaar; delete obj.otp;
  delete obj.otpExpire; delete obj.passwordResetOtp; delete obj.passwordResetExpire;
  return obj;
};

module.exports = mongoose.model('Citizen', citizenSchema);
