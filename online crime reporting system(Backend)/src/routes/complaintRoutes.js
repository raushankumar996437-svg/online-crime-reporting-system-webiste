// src/routes/complaintRoutes.js
const express = require('express');
const router  = express.Router();

const {
  fileComplaint, trackComplaint, getMyCases, getMyCaseById
} = require('../controllers/complaintController');

const { protectCitizen }           = require('../middleware/auth');
const { optionalProtectCitizen } = require('../middleware/auth');
const { validate, complaintRules } = require('../middleware/validate');
const upload                       = require('../middleware/upload');

// ── PUBLIC ──────────────────────────────────────────────────────
// GET /api/complaints/track/:caseId  — anyone can track by case ID
router.get('/track/:caseId', trackComplaint);

// ── CITIZEN (Protected) ─────────────────────────────────────────
// GET /api/complaints/my/:id  — citizen's single case detail (MUST BE BEFORE /my due to route matching order)
router.get('/my/:id', protectCitizen, getMyCaseById);

// GET /api/complaints/my  — citizen's own cases
router.get('/my', protectCitizen, getMyCases);

// POST /api/complaints  — file a new complaint (citizen or anonymous)
router.post(
  '/',
  optionalProtectCitizen,
  (req, res, next) => { req.uploadFolder = 'evidence'; next(); },
  upload.array('evidence', 10),
  complaintRules,
  validate,
  fileComplaint
);

// POST /api/complaints/anonymous  — file without login
router.post(
  '/anonymous',
  (req, res, next) => { req.uploadFolder = 'evidence'; next(); },
  upload.array('evidence', 10),
  complaintRules,
  validate,
  fileComplaint
);

module.exports = router;
