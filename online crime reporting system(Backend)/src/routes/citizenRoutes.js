// src/routes/citizenRoutes.js
const express = require('express');
const router  = express.Router();

const { getDashboard, updateProfile, changePassword } = require('../controllers/citizenController');
const { protectCitizen } = require('../middleware/auth');

router.use(protectCitizen);

// GET /api/citizens/dashboard
router.get('/dashboard', getDashboard);

// PUT /api/citizens/profile
router.put('/profile', updateProfile);

// PUT /api/citizens/change-password
router.put('/change-password', changePassword);

module.exports = router;
