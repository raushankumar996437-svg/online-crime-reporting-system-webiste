// src/routes/officerRoutes.js
const express = require('express');
const router  = express.Router();

const {
  getAllOfficers, getOfficerById, createOfficer,
  updateOfficer, updateOfficerStatus, deleteOfficer, updateMyStatus
} = require('../controllers/officerController');

const { protectOfficer, adminOnly } = require('../middleware/auth');

router.use(protectOfficer);

// GET /api/officers  — list all officers
router.get('/', getAllOfficers);

// GET /api/officers/:id
router.get('/:id', getOfficerById);

// POST /api/officers  — create officer (admin only)
router.post('/', adminOnly, createOfficer);

// PUT /api/officers/:id  — update officer (admin only)
router.put('/:id', adminOnly, updateOfficer);

// PATCH /api/officers/:id/status  — update status (admin)
router.patch('/:id/status', adminOnly, updateOfficerStatus);

// PATCH /api/officers/me/status  — officer updates own status
router.patch('/me/status', updateMyStatus);

// DELETE /api/officers/:id  — deactivate (admin only)
router.delete('/:id', adminOnly, deleteOfficer);

module.exports = router;
