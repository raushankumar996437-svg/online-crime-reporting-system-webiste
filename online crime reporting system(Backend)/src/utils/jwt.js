// src/utils/jwt.js
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'suraksha_secret_2024', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const generateRefreshToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_REFRESH_SECRET || 'suraksha_refresh_2024', {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET || 'suraksha_secret_2024');
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'suraksha_refresh_2024');
};

const sendTokenResponse = (user, statusCode, res, role) => {
  const token        = generateToken(user._id, role);
  const refreshToken = generateRefreshToken(user._id, role);

  res.status(statusCode).json({
    success: true,
    token,
    refreshToken,
    user: role === 'citizen' ? {
      _id:        user._id,
      citizenId:  user.citizenId,
      firstName:  user.firstName,
      lastName:   user.lastName,
      email:      user.email,
      mobile:     user.mobile,
      state:      user.state,
      isVerified: user.isVerified,
      role:       'citizen'
    } : {
      _id:        user._id,
      badgeId:    user.badgeId,
      name:       user.name,
      email:      user.email,
      rank:       user.rank,
      department: user.department,
      station:    user.station,
      status:     user.status,
      role:       user.role || 'officer'
    }
  });
};

module.exports = { generateToken, generateRefreshToken, verifyToken, verifyRefreshToken, sendTokenResponse };
