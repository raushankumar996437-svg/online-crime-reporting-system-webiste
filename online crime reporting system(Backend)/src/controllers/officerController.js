// src/controllers/officerController.js
const Officer = require('../models/Officer');

// @GET /api/officers  (admin)
const getAllOfficers = async (req, res) => {
  const query = { isActive: true };
  if (req.query.status)     query.status     = req.query.status;
  if (req.query.department) query.department = req.query.department;
  if (req.query.search) {
    query.$or = [
      { name:    { $regex: req.query.search, $options: 'i' } },
      { badgeId: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const officers = await Officer.find(query).select('-password -otp -passwordResetOtp').sort({ name: 1 });
  res.json({ success: true, count: officers.length, data: officers });
};

// @GET /api/officers/:id  (admin)
const getOfficerById = async (req, res) => {
  const officer = await Officer.findById(req.params.id).select('-password -otp -passwordResetOtp');
  if (!officer) return res.status(404).json({ success: false, message: 'Officer not found' });
  res.json({ success: true, data: officer });
};

// @POST /api/officers  (admin only)
const createOfficer = async (req, res) => {
  const { name, email, badgeId, password, rank, department, station, jurisdiction, mobile, role } = req.body;

  const existing = await Officer.findOne({ $or: [{ email }, { badgeId: badgeId?.toUpperCase() }] });
  if (existing) return res.status(400).json({ success: false, message: 'Officer with this email or badge ID already exists' });

  const officer = await Officer.create({ name, email, badgeId, password, rank, department, station, jurisdiction, mobile, role });

  res.status(201).json({ success: true, message: 'Officer created successfully', data: officer });
};

// @PUT /api/officers/:id  (admin)
const updateOfficer = async (req, res) => {
  const { password, ...updateData } = req.body; // Don't update password here
  const officer = await Officer.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true }).select('-password');
  if (!officer) return res.status(404).json({ success: false, message: 'Officer not found' });
  res.json({ success: true, data: officer });
};

// @PATCH /api/officers/:id/status  (admin)
const updateOfficerStatus = async (req, res) => {
  const { status } = req.body;
  const officer = await Officer.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-password');
  if (!officer) return res.status(404).json({ success: false, message: 'Officer not found' });
  res.json({ success: true, message: `Officer status updated to ${status}`, data: officer });
};

// @DELETE /api/officers/:id  (admin)
const deleteOfficer = async (req, res) => {
  await Officer.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ success: true, message: 'Officer deactivated' });
};

// @PATCH /api/officers/me/status  (officer - update own status)
const updateMyStatus = async (req, res) => {
  const { status } = req.body;
  const officer = await Officer.findByIdAndUpdate(req.officer._id, { status }, { new: true }).select('-password');
  res.json({ success: true, data: officer });
};

module.exports = { getAllOfficers, getOfficerById, createOfficer, updateOfficer, updateOfficerStatus, deleteOfficer, updateMyStatus };
