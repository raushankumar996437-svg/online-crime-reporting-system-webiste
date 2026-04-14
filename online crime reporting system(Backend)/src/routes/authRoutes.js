// src/routes/authRoutes.js
const express = require('express');
const router  = express.Router();
const passport = require('passport');

const {
  citizenRegister, citizenLogin, citizenForgotPassword,
  citizenVerifyOTP, citizenResetPassword, getCitizenProfile,
  officerRegister, officerLogin, officerForgotPassword, officerVerifyOTP,
  officerResetPassword, getOfficerProfile,
  googleAuth, googleAuthCallback
} = require('../controllers/authController');

const { protectCitizen, protectOfficer } = require('../middleware/auth');
const {
  validate, citizenRegisterRules, citizenLoginRules,
  officerRegisterRules, officerLoginRules, forgotPasswordRules, resetPasswordRules
} = require('../middleware/validate');

// ── CITIZEN AUTH ────────────────────────────────────────────────
// POST /api/auth/citizen/register
router.post('/citizen/register', citizenRegister);

// POST /api/auth/citizen/login
router.post('/citizen/login', citizenLoginRules, validate, citizenLogin);

// POST /api/auth/citizen/forgot-password
router.post('/citizen/forgot-password', forgotPasswordRules, validate, citizenForgotPassword);

// POST /api/auth/citizen/verify-otp
router.post('/citizen/verify-otp', citizenVerifyOTP);

// POST /api/auth/citizen/reset-password
router.post('/citizen/reset-password', resetPasswordRules, validate, citizenResetPassword);

// GET /api/auth/citizen/me  (protected)
router.get('/citizen/me', protectCitizen, getCitizenProfile);

// ── OFFICER / ADMIN AUTH ────────────────────────────────────────
// POST /api/auth/officer/register
router.post('/officer/register', officerRegisterRules, validate, officerRegister);

// POST /api/auth/officer/login
router.post('/officer/login', officerLoginRules, validate, officerLogin);

// POST /api/auth/officer/forgot-password
router.post('/officer/forgot-password', forgotPasswordRules, validate, officerForgotPassword);

// POST /api/auth/officer/verify-otp
router.post('/officer/verify-otp', officerVerifyOTP);

// POST /api/auth/officer/reset-password
router.post('/officer/reset-password', resetPasswordRules, validate, officerResetPassword);

// GET /api/auth/officer/me  (protected)
router.get('/officer/me', protectOfficer, getOfficerProfile);

// ── GOOGLE AUTH ───────────────────────────────────────────────
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  // GET /api/auth/google
  router.get('/google', googleAuth);

  // GET /api/auth/google/callback
  router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/login' }), googleAuthCallback);
}

module.exports = router;
