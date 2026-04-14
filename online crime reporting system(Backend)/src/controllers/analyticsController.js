// src/controllers/analyticsController.js
const Complaint = require('../models/Complaint');
const Officer   = require('../models/Officer');
const Citizen   = require('../models/Citizen');

// @GET /api/analytics/overview  (admin)
const getOverview = async (req, res) => {
  const [
    totalComplaints,
    openComplaints,
    investigatingComplaints,
    resolvedComplaints,
    rejectedComplaints,
    urgentComplaints,
    totalOfficers,
    activeOfficers,
    totalCitizens
  ] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.countDocuments({ status: 'OPEN' }),
    Complaint.countDocuments({ status: 'INVESTIGATING' }),
    Complaint.countDocuments({ status: 'RESOLVED' }),
    Complaint.countDocuments({ status: 'REJECTED' }),
    Complaint.countDocuments({ urgency: 'high', status: { $in: ['OPEN', 'INVESTIGATING'] } }),
    Officer.countDocuments({ isActive: true }),
    Officer.countDocuments({ status: 'On Duty', isActive: true }),
    Citizen.countDocuments({ isActive: true })
  ]);

  const resolutionRate = totalComplaints > 0
    ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1)
    : 0;

  res.json({
    success: true,
    data: {
      totalComplaints,
      openComplaints,
      investigatingComplaints,
      resolvedComplaints,
      rejectedComplaints,
      urgentComplaints,
      totalOfficers,
      activeOfficers,
      totalCitizens,
      resolutionRate: parseFloat(resolutionRate)
    }
  });
};

// @GET /api/analytics/by-category  (admin)
const getByCategory = async (req, res) => {
  const data = await Complaint.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  res.json({ success: true, data });
};

// @GET /api/analytics/by-status  (admin)
const getByStatus = async (req, res) => {
  const data = await Complaint.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  res.json({ success: true, data });
};

// @GET /api/analytics/by-urgency  (admin)
const getByUrgency = async (req, res) => {
  const data = await Complaint.aggregate([
    { $group: { _id: '$urgency', count: { $sum: 1 } } }
  ]);
  res.json({ success: true, data });
};

// @GET /api/analytics/monthly  (admin)
const getMonthlyTrend = async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();

  const data = await Complaint.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`)
        }
      }
    },
    {
      $group: {
        _id:      { month: { $month: '$createdAt' }, status: '$status' },
        count:    { $sum: 1 }
      }
    },
    { $sort: { '_id.month': 1 } }
  ]);

  // Build monthly array with filed + resolved per month
  const months = Array.from({ length: 12 }, (_, i) => ({
    month:    i + 1,
    filed:    0,
    resolved: 0
  }));

  data.forEach(d => {
    const m = d._id.month - 1;
    months[m].filed += d.count;
    if (d._id.status === 'RESOLVED') months[m].resolved += d.count;
  });

  res.json({ success: true, data: months });
};

// @GET /api/analytics/weekly  (admin)
const getWeeklyTrend = async (req, res) => {
  const data = await Complaint.aggregate([
    {
      $match: {
        createdAt: { $gte: new Date(Date.now() - 56 * 24 * 60 * 60 * 1000) } // last 8 weeks
      }
    },
    {
      $group: {
        _id:   { week: { $isoWeek: '$createdAt' }, status: '$status' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.week': 1 } }
  ]);
  res.json({ success: true, data });
};

// @GET /api/analytics/hourly  (admin - today)
const getHourlyToday = async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const data = await Complaint.aggregate([
    { $match: { createdAt: { $gte: startOfDay } } },
    { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
    { $sort: { '_id': 1 } }
  ]);

  // Fill 24 hours
  const hours = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
  data.forEach(d => { hours[d._id].count = d.count; });

  res.json({ success: true, data: hours });
};

// @GET /api/analytics/top-officers  (admin)
const getTopOfficers = async (req, res) => {
  const officers = await Officer.find({ isActive: true, closedCases: { $gt: 0 } })
    .select('name badgeId rank department closedCases activeCases rating')
    .sort({ closedCases: -1 })
    .limit(10);

  const data = officers.map(o => ({
    ...o.toObject(),
    resolutionRate: o.activeCases + o.closedCases > 0
      ? ((o.closedCases / (o.activeCases + o.closedCases)) * 100).toFixed(1)
      : 0
  }));

  res.json({ success: true, data });
};

// @GET /api/analytics/by-department  (admin)
const getByDepartment = async (req, res) => {
  const data = await Complaint.aggregate([
    { $lookup: { from: 'officers', localField: 'assignedOfficer', foreignField: '_id', as: 'officer' } },
    { $unwind: { path: '$officer', preserveNullAndEmpty: true } },
    { $group: { _id: '$officer.department', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'RESOLVED'] }, 1, 0] } } } },
    { $match: { _id: { $ne: null } } },
    { $sort: { total: -1 } }
  ]);
  res.json({ success: true, data });
};

// @GET /api/analytics/response-time  (admin)
const getResponseTime = async (req, res) => {
  const data = await Complaint.aggregate([
    { $match: { assignedAt: { $exists: true }, createdAt: { $exists: true } } },
    {
      $project: {
        responseHours: {
          $divide: [{ $subtract: ['$assignedAt', '$createdAt'] }, 3600000]
        },
        createdAt: 1
      }
    },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, avgResponseHours: { $avg: '$responseHours' } } },
    { $sort: { '_id': -1 } },
    { $limit: 30 }
  ]);
  res.json({ success: true, data });
};

module.exports = {
  getOverview, getByCategory, getByStatus, getByUrgency,
  getMonthlyTrend, getWeeklyTrend, getHourlyToday,
  getTopOfficers, getByDepartment, getResponseTime
};
