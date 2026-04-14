// src/routes/analyticsRoutes.js
const express = require('express');
const router  = express.Router();

const {
  getOverview, getByCategory, getByStatus, getByUrgency,
  getMonthlyTrend, getWeeklyTrend, getHourlyToday,
  getTopOfficers, getByDepartment, getResponseTime
} = require('../controllers/analyticsController');

const { protectOfficer } = require('../middleware/auth');

router.use(protectOfficer);

// GET /api/analytics/overview
router.get('/overview',        getOverview);

// GET /api/analytics/by-category
router.get('/by-category',     getByCategory);

// GET /api/analytics/by-status
router.get('/by-status',       getByStatus);

// GET /api/analytics/by-urgency
router.get('/by-urgency',      getByUrgency);

// GET /api/analytics/monthly?year=2024
router.get('/monthly',         getMonthlyTrend);

// GET /api/analytics/weekly
router.get('/weekly',          getWeeklyTrend);

// GET /api/analytics/hourly
router.get('/hourly',          getHourlyToday);

// GET /api/analytics/top-officers
router.get('/top-officers',    getTopOfficers);

// GET /api/analytics/by-department
router.get('/by-department',   getByDepartment);

// GET /api/analytics/response-time
router.get('/response-time',   getResponseTime);

module.exports = router;
