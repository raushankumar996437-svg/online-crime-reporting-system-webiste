// src/routes/adminRoutes.js
const express = require('express');
const router  = express.Router();

const {
  getAllComplaints, getComplaintById, assignComplaint,
  updateComplaintStatus, addTimelineUpdate, flagComplaint, deleteComplaint
} = require('../controllers/complaintController');

const { getAllCitizens, toggleCitizenStatus } = require('../controllers/citizenController');
const { protectOfficer, adminOnly }           = require('../middleware/auth');

// All admin routes require officer authentication
router.use(protectOfficer);

// ── COMPLAINT MANAGEMENT ────────────────────────────────────────
// GET  /api/admin/complaints
router.get('/complaints', getAllComplaints);

// GET  /api/admin/complaints/:id
router.get('/complaints/:id', getComplaintById);

// PATCH /api/admin/complaints/:id/assign
router.patch('/complaints/:id/assign', assignComplaint);

// PATCH /api/admin/complaints/:id/status
router.patch('/complaints/:id/status', updateComplaintStatus);

// PATCH /api/admin/complaints/:id/timeline
router.patch('/complaints/:id/timeline', addTimelineUpdate);

// PATCH /api/admin/complaints/:id/flag
router.patch('/complaints/:id/flag', flagComplaint);

// DELETE /api/admin/complaints/:id  (admin only)
router.delete('/complaints/:id', adminOnly, deleteComplaint);

// ── CITIZEN MANAGEMENT (admin only) ────────────────────────────
// GET /api/admin/citizens
router.get('/citizens', adminOnly, getAllCitizens);

// PATCH /api/admin/citizens/:id/toggle
router.patch('/citizens/:id/toggle', adminOnly, toggleCitizenStatus);

module.exports = router;
