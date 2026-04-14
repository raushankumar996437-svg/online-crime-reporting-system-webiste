// src/models/Complaint.js
const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, required: true },
  updatedBy:   { type: mongoose.Schema.Types.ObjectId, refPath: 'updatedByModel' },
  updatedByModel: { type: String, enum: ['Citizen', 'Officer'] },
  date:        { type: Date, default: Date.now }
});

const evidenceSchema = new mongoose.Schema({
  filename:    { type: String, required: true },
  originalName:{ type: String },
  mimetype:    { type: String },
  size:        { type: Number },
  path:        { type: String, required: true },
  uploadedAt:  { type: Date, default: Date.now }
});

const complaintSchema = new mongoose.Schema({
  caseId: { type: String, unique: true },

  // Reporter info
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'Citizen' },
  isAnonymous: { type: Boolean, default: false },
  reporterName:  { type: String },
  reporterPhone: { type: String },
  reporterEmail: { type: String },
  reporterRelation: {
    type: String,
    enum: ['I am the victim', 'Witness', 'Reporting on behalf of victim', 'Informant'],
    default: 'I am the victim'
  },

  // Incident info
  category: {
    type: String,
    enum: ['Cybercrime', 'Vehicle Theft', 'Financial Fraud', 'Burglary',
           'Assault / EVE Teasing', 'Missing Person', 'Drug Trafficking',
           'Harassment / Stalking', 'Domestic Violence', 'Other'],
    required: [true, 'Crime category is required']
  },
  incidentDate: { type: Date, required: [true, 'Incident date is required'] },
  location: {
    address: { type: String, required: [true, 'Location is required'] },
    city:    { type: String },
    state:   { type: String },
    pincode: { type: String }
  },
  description: { type: String, required: [true, 'Description is required'], minlength: 20 },
  suspectDescription: { type: String },
  additionalNotes:    { type: String },

  // Classification
  urgency: {
    type: String, enum: ['low', 'med', 'high'],
    required: [true, 'Urgency level is required']
  },
  status: {
    type: String,
    enum: ['OPEN', 'UNDER REVIEW', 'INVESTIGATING', 'RESOLVED', 'CLOSED', 'REJECTED'],
    default: 'OPEN'
  },

  // Assignment
  assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer', default: null },
  assignedAt:      { type: Date },
  station:         { type: String },
  nextHearing:     { type: Date },

  // Evidence
  evidence: [evidenceSchema],

  // Timeline / audit trail
  timeline: [timelineSchema],

  // Resolution
  resolutionNote: { type: String },
  resolvedAt:     { type: Date },

  // Flags
  isFlagged:  { type: Boolean, default: false },
  flagReason: { type: String }
}, { timestamps: true });

// Auto-generate caseId
complaintSchema.pre('save', async function (next) {
  if (this.isNew) {
    const year  = new Date().getFullYear();
    const count = await mongoose.model('Complaint').countDocuments();
    this.caseId = `SUK-${year}-${String(count + 1).padStart(6, '0')}`;
    // Initial timeline entry
    this.timeline.push({
      title: 'Complaint Registered',
      description: 'Complaint received and Case ID assigned. Acknowledgment sent to reporter.',
    });
  }
  next();
});

// Index for fast search
complaintSchema.index({ caseId: 1, status: 1, category: 1, urgency: 1 });
complaintSchema.index({ citizen: 1 });
complaintSchema.index({ assignedOfficer: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
