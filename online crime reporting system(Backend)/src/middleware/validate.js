// src/middleware/validate.js
const { validationResult, body } = require('express-validator');

// Run validation result check
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

// Citizen register rules
const citizenRegisterRules = [
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }),
  body('lastName').optional({ checkFalsy: true }).trim().isLength({ max: 50 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('mobile')
    .trim()
    .customSanitizer(value => (value || '').replace(/\D/g, ''))
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Valid 10-digit Indian mobile required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('state').optional().trim()
];

// Citizen login rules
const citizenLoginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required')
];

// Officer login rules
const officerLoginRules = [
  body('badgeId').trim().notEmpty().withMessage('Badge ID is required'),
  body('password').notEmpty().withMessage('Password is required')
];

// Officer register rules
const officerRegisterRules = [
  body('name').trim().notEmpty().withMessage('Officer name is required').isLength({ max: 80 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('badgeId').trim().notEmpty().withMessage('Badge ID is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('rank').trim().notEmpty().withMessage('Rank is required').isIn([
    'Constable', 'Head Constable', 'ASI', 'SI', 'Sub-Inspector', 'Inspector', 'DSP', 'SP', 'SSP'
  ]),
  body('department').trim().notEmpty().withMessage('Department is required').isIn([
    'Cyber Crime Cell', 'Homicide Division', 'Narcotics Bureau', 'Traffic Police', 'Special Branch', 'General'
  ]),
  body('station').optional().trim().isLength({ max: 100 }),
  body('jurisdiction').optional().trim().isLength({ max: 100 }),
  body('mobile').optional().trim().customSanitizer(value => (value || '').replace(/\D/g, '')).matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit Indian mobile required'),
  body('role').optional().isIn(['officer', 'supervisor', 'admin']).withMessage('Invalid role')
];

// Complaint rules
const complaintRules = [
  body('category').notEmpty().withMessage('Category is required').isIn([
    'Cybercrime','Vehicle Theft','Financial Fraud','Burglary',
    'Assault / EVE Teasing','Missing Person','Drug Trafficking',
    'Harassment / Stalking','Domestic Violence','Other'
  ]),
  body('incidentDate').isISO8601().withMessage('Valid incident date required'),
  body('location.address').trim().notEmpty().withMessage('Location address is required'),
  body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  body('urgency').optional().isIn(['low', 'med', 'high', 'LOW', 'MEDIUM', 'HIGH']).withMessage('Urgency must be low, med, high, LOW, MEDIUM, or HIGH')
];

// Forgot password rules
const forgotPasswordRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail()
];

// Reset password rules
const resetPasswordRules = [
  body('otp').trim().isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

module.exports = {
  validate,
  citizenRegisterRules,
  citizenLoginRules,
  officerLoginRules,
  officerRegisterRules,
  complaintRules,
  forgotPasswordRules,
  resetPasswordRules
};
