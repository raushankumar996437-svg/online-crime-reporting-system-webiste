// src/controllers/complaintController.js
const Complaint = require('../models/Complaint');
const Officer   = require('../models/Officer');
const { sendCaseUpdateEmail } = require('../utils/email');

// ═══════════════════════════════════════════════
//  CITIZEN — File & Track
// ═══════════════════════════════════════════════

// @POST /api/complaints  (citizen)
const fileComplaint = async (req, res) => {
  try {
    const {
      category, incidentDate, location, description,
      urgency, isAnonymous, reporterName, reporterPhone,
      reporterEmail, reporterRelation, suspectDescription, additionalNotes
    } = req.body;

    // Validate required fields
    if (!category || !incidentDate || !location || !description) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: category, incidentDate, location, description'
      });
    }

    // Handle uploaded files
    const evidence = req.files ? req.files.map(f => ({
      filename:     f.filename,
      originalName: f.originalname,
      mimetype:     f.mimetype,
      size:         f.size,
      path:         `/uploads/evidence/${f.filename}`
    })) : [];

    const complaint = await Complaint.create({
      citizen:       req.citizen?._id || null,
      isAnonymous:   isAnonymous === 'true' || isAnonymous === true,
      reporterName:  reporterName || 'Anonymous',
      reporterPhone: reporterPhone || '',
      reporterEmail: reporterEmail || '',
      reporterRelation: reporterRelation || '',
      category,
      incidentDate,
      location: typeof location === 'string' ? JSON.parse(location) : location,
      description,
      urgency: urgency || 'MEDIUM',
      evidence,
      suspectDescription: suspectDescription || '',
      additionalNotes: additionalNotes || ''
    });

    res.status(201).json({
      success: true,
      message: 'Complaint filed successfully',
      data: {
        caseId: complaint.caseId,
        _id: complaint._id,
        status: complaint.status,
        createdAt: complaint.createdAt
      }
    });
  } catch (err) {
    console.error('File complaint error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to file complaint. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @GET /api/complaints/track/:caseId  (public)
const trackComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ caseId: req.params.caseId })
      .populate('assignedOfficer', 'name badgeId rank department mobile station');
    if (!complaint) return res.status(404).json({ success: false, message: 'Case not found' });

    // Return safe public data
    res.json({
      success: true,
      data: {
        caseId:          complaint.caseId,
        category:        complaint.category,
        status:          complaint.status,
        urgency:         complaint.urgency,
        incidentDate:    complaint.incidentDate,
        location:        complaint.location,
        createdAt:       complaint.createdAt,
        assignedOfficer: complaint.assignedOfficer,
        nextHearing:     complaint.nextHearing,
        timeline:        complaint.timeline,
        resolvedAt:      complaint.resolvedAt,
        resolutionNote:  complaint.resolutionNote
      }
    });
  } catch (err) {
    console.error('Track complaint error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to track complaint',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @GET /api/complaints/my  (citizen - own complaints)
const getMyCases = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const query = { citizen: req.citizen._id };
    if (req.query.status)   query.status   = req.query.status;
    if (req.query.category) query.category = req.query.category;

    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .populate('assignedOfficer', 'name badgeId rank')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit),
      Complaint.countDocuments(query)
    ]);

    res.json({ success: true, total, page, pages: Math.ceil(total / limit), data: complaints });
  } catch (err) {
    console.error('Get my cases error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your cases',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @GET /api/complaints/my/:id  (citizen - single case detail)
const getMyCaseById = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ _id: req.params.id, citizen: req.citizen._id })
      .populate('assignedOfficer', 'name badgeId rank department station mobile');
    if (!complaint) return res.status(404).json({ success: false, message: 'Case not found' });
    res.json({ success: true, data: complaint });
  } catch (err) {
    console.error('Get my case by ID error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch case details',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// ═══════════════════════════════════════════════
//  ADMIN — All Cases Management
// ═══════════════════════════════════════════════

// @GET /api/admin/complaints  (officer/admin)
const getAllComplaints = async (req, res) => {
  try {
    const page     = parseInt(req.query.page)     || 1;
    const limit    = parseInt(req.query.limit)    || 20;
    const skip     = (page - 1) * limit;
    const query    = {};

    if (req.query.status)   query.status   = req.query.status;
    if (req.query.category) query.category = req.query.category;
    if (req.query.urgency)  query.urgency  = req.query.urgency;
    if (req.query.search) {
      query.$or = [
        { caseId:       { $regex: req.query.search, $options: 'i' } },
        { category:     { $regex: req.query.search, $options: 'i' } },
        { reporterName: { $regex: req.query.search, $options: 'i' } },
        { 'location.address': { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .populate('assignedOfficer', 'name badgeId rank department')
        .populate('citizen', 'firstName lastName email mobile citizenId')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit),
      Complaint.countDocuments(query)
    ]);

    res.json({ success: true, total, page, pages: Math.ceil(total / limit), data: complaints });
  } catch (err) {
    console.error('Get all complaints error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch complaints',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @GET /api/admin/complaints/:id  (officer/admin - full detail)
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('assignedOfficer', 'name badgeId rank department station mobile email')
      .populate('citizen', 'firstName lastName email mobile citizenId');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, data: complaint });
  } catch (err) {
    console.error('Get complaint by ID error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch complaint details',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @PATCH /api/admin/complaints/:id/assign  (officer/admin)
const assignComplaint = async (req, res) => {
  try {
    const { officerId } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    const officer = await Officer.findById(officerId);
    if (!officer) return res.status(404).json({ success: false, message: 'Officer not found' });

    complaint.assignedOfficer = officerId;
    complaint.assignedAt      = new Date();
    complaint.status          = 'INVESTIGATING';
    complaint.station         = officer.station;

    complaint.timeline.push({
      title:       'Case Assigned',
      description: `Assigned to ${officer.rank} ${officer.name} (Badge: ${officer.badgeId}), ${officer.department}`,
      updatedBy:   req.officer._id,
      updatedByModel: 'Officer'
    });

    await complaint.save();

    // Update officer case count
    await Officer.findByIdAndUpdate(officerId, { $inc: { activeCases: 1 } });

    res.json({ success: true, message: 'Case assigned successfully', data: complaint });
  } catch (err) {
    console.error('Assign complaint error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to assign complaint',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @PATCH /api/admin/complaints/:id/status  (officer/admin)
const updateComplaintStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['OPEN', 'UNDER REVIEW', 'INVESTIGATING', 'RESOLVED', 'CLOSED', 'REJECTED'];
    if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });

    const complaint = await Complaint.findById(req.params.id).populate('citizen');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    const prevStatus = complaint.status;
    complaint.status = status;

    if (status === 'RESOLVED' || status === 'CLOSED') {
      complaint.resolvedAt     = new Date();
      complaint.resolutionNote = note || '';
      if (complaint.assignedOfficer) {
        await Officer.findByIdAndUpdate(complaint.assignedOfficer, {
          $inc: { activeCases: -1, closedCases: 1 }
        });
      }
    }

    complaint.timeline.push({
      title:       `Status Updated: ${prevStatus} → ${status}`,
      description: note || `Case status changed from ${prevStatus} to ${status}`,
      updatedBy:   req.officer._id,
      updatedByModel: 'Officer'
    });

    await complaint.save();

    // Notify citizen by email if applicable
    if (complaint.citizen && complaint.citizen.email && !complaint.isAnonymous) {
      try {
        await sendCaseUpdateEmail({
          to:          complaint.citizen.email,
          name:        complaint.citizen.firstName,
          caseId:      complaint.caseId,
          updateTitle: `Status Updated to ${status}`,
          updateDesc:  note || `Your case status has been updated to ${status}`
        });
      } catch (e) { console.log('Email notification failed:', e.message); }
    }

    res.json({ success: true, message: 'Status updated successfully', data: complaint });
  } catch (err) {
    console.error('Update complaint status error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update complaint status',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @PATCH /api/admin/complaints/:id/timeline  (officer/admin - add update)
const addTimelineUpdate = async (req, res) => {
  try {
    const { title, description } = req.body;
    const complaint = await Complaint.findById(req.params.id).populate('citizen');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.timeline.push({
      title, description,
      updatedBy: req.officer._id,
      updatedByModel: 'Officer'
    });
    await complaint.save();

    // Notify citizen
    if (complaint.citizen && complaint.citizen.email && !complaint.isAnonymous) {
      try {
        await sendCaseUpdateEmail({
          to: complaint.citizen.email, name: complaint.citizen.firstName,
          caseId: complaint.caseId, updateTitle: title, updateDesc: description
        });
      } catch (e) { console.log('Email notification failed:', e.message); }
    }

    res.json({ success: true, message: 'Timeline updated', data: complaint.timeline });
  } catch (err) {
    console.error('Add timeline update error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to add timeline update',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @PATCH /api/admin/complaints/:id/flag  (admin)
const flagComplaint = async (req, res) => {
  try {
    const { isFlagged, flagReason } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id, { isFlagged, flagReason }, { new: true }
    );
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, message: `Case ${isFlagged ? 'flagged' : 'unflagged'}`, data: complaint });
  } catch (err) {
    console.error('Flag complaint error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to flag complaint',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// @DELETE /api/admin/complaints/:id  (admin only)
const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    res.json({ success: true, message: 'Complaint deleted' });
  } catch (err) {
    console.error('Delete complaint error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete complaint',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

module.exports = {
  fileComplaint, trackComplaint, getMyCases, getMyCaseById,
  getAllComplaints, getComplaintById, assignComplaint,
  updateComplaintStatus, addTimelineUpdate, flagComplaint, deleteComplaint
};
