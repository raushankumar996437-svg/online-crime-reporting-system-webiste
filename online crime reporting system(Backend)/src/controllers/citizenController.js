// src/controllers/citizenController.js
const Citizen   = require('../models/Citizen');
const Complaint = require('../models/Complaint');

// @GET /api/citizens/dashboard  (citizen)
const getDashboard = async (req, res) => {
  const citizenId = req.citizen._id;

  const [total, investigating, resolved, open] = await Promise.all([
    Complaint.countDocuments({ citizen: citizenId }),
    Complaint.countDocuments({ citizen: citizenId, status: 'INVESTIGATING' }),
    Complaint.countDocuments({ citizen: citizenId, status: 'RESOLVED' }),
    Complaint.countDocuments({ citizen: citizenId, status: 'OPEN' }),
  ]);

  const recent = await Complaint.find({ citizen: citizenId })
    .populate('assignedOfficer', 'name badgeId rank')
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    success: true,
    data: {
      stats: { total, investigating, resolved, open },
      recentCases: recent,
      citizen: req.citizen.toPublicJSON()
    }
  });
};

// @PUT /api/citizens/profile  (citizen)
const updateProfile = async (req, res) => {
  const { firstName, lastName, mobile, state, address } = req.body;

  const citizen = await Citizen.findByIdAndUpdate(
    req.citizen._id,
    { firstName, lastName, mobile, state, address },
    { new: true, runValidators: true }
  );

  res.json({ success: true, message: 'Profile updated successfully', data: citizen.toPublicJSON() });
};

// @PUT /api/citizens/change-password  (citizen)
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const citizen = await Citizen.findById(req.citizen._id).select('+password');
  const isMatch = await citizen.matchPassword(currentPassword);
  if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

  citizen.password = newPassword;
  await citizen.save();

  res.json({ success: true, message: 'Password changed successfully' });
};

// @GET /api/citizens  (admin only - list all citizens)
const getAllCitizens = async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip  = (page - 1) * limit;

  const query = {};
  if (req.query.search) {
    query.$or = [
      { firstName: { $regex: req.query.search, $options: 'i' } },
      { email:     { $regex: req.query.search, $options: 'i' } },
      { citizenId: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const [citizens, total] = await Promise.all([
    Citizen.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Citizen.countDocuments(query)
  ]);

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), data: citizens });
};

// @PATCH /api/citizens/:id/toggle  (admin only)
const toggleCitizenStatus = async (req, res) => {
  const citizen = await Citizen.findById(req.params.id);
  if (!citizen) return res.status(404).json({ success: false, message: 'Citizen not found' });

  citizen.isActive = !citizen.isActive;
  await citizen.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: `Citizen account ${citizen.isActive ? 'activated' : 'deactivated'}`,
    data: { isActive: citizen.isActive }
  });
};

module.exports = { getDashboard, updateProfile, changePassword, getAllCitizens, toggleCitizenStatus };
