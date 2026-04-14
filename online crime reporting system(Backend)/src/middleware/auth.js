// src/middleware/auth.js

const { verifyToken } = require('../utils/jwt');
const Citizen = require('../models/Citizen');
const Officer = require('../models/Officer');


// ================== PROTECT CITIZEN ==================

const protectCitizen = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    const decoded = verifyToken(token);

    if (decoded.role !== 'citizen') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized for citizen access'
      });
    }

    // ✅ UPDATED — using Mongoose model
    const citizen = await Citizen.findById(decoded.id);

    if (!citizen || !citizen.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized'
      });
    }

    req.citizen = citizen;
    next();

  } catch (err) {
    res.status(401).json({
      success: false,
      message: 'Not authorized'
    });
  }
};


// ================== PROTECT OFFICER ==================

const protectOfficer = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    const decoded = verifyToken(token);

    if (decoded.role !== 'officer') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized for officer access'
      });
    }

    // ✅ UPDATED — using Mongoose model
    const officer = await Officer.findById(decoded.id);

    if (!officer || !officer.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized'
      });
    }

    req.officer = officer;
    next();

  } catch (err) {
    res.status(401).json({
      success: false,
      message: 'Not authorized'
    });
  }
};


// ================== ADMIN ONLY ==================

const adminOnly = (req, res, next) => {
  if (!req.officer || req.officer.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};


// ================== OPTIONAL PROTECT ==================

const optionalProtectCitizen = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = verifyToken(token);

      if (decoded.role === 'citizen') {

        // ✅ UPDATED — using Mongoose model
        const citizen = await Citizen.findById(decoded.id);

        if (citizen && citizen.isActive) {
          req.citizen = citizen;
        }

      }
    }

    next();

  } catch (err) {
    next();
  }
};


module.exports = {
  protectCitizen,
  protectOfficer,
  adminOnly,
  optionalProtectCitizen
};