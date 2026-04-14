// src/models/Officer.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const officerSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: {
    type: String, required: [true, 'Email is required'],
    unique: true, lowercase: true, trim: true
  },
  badgeId: {
    type: String, required: [true, 'Badge ID is required'],
    unique: true, uppercase: true, trim: true
  },
  password: { type: String, required: true, minlength: 6, select: false },
  rank: {
    type: String,
    enum: ['Constable', 'Head Constable', 'ASI', 'SI', 'Sub-Inspector', 'Inspector', 'DSP', 'SP', 'SSP'],
    default: 'Constable'
  },
  department: {
    type: String,
    enum: ['Cyber Crime Cell', 'Homicide Division', 'Narcotics Bureau', 'Traffic Police', 'Special Branch', 'General'],
    required: true
  },
  station: { type: String, trim: true },
  jurisdiction: { type: String, trim: true },
  mobile: { type: String },
  profilePhoto: { type: String, default: null },
  role: { type: String, enum: ['officer', 'supervisor', 'admin'], default: 'officer' },
  status: {
    type: String, enum: ['On Duty', 'Field', 'Off Duty', 'On Leave'],
    default: 'Off Duty'
  },
  isActive: { type: Boolean, default: true },
  activeCases: { type: Number, default: 0 },
  closedCases: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  otp: { type: String, select: false },
  otpExpire: { type: Date, select: false },
  passwordResetOtp: { type: String, select: false },
  passwordResetExpire: { type: Date, select: false },
  lastLogin: { type: Date }
}, { timestamps: true });

officerSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

officerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Officer', officerSchema);
