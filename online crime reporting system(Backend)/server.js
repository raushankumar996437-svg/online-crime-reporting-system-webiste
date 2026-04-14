const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const passport = require('passport');
const path = require('path');
require('dotenv').config();
require('express-async-errors');

const app = express();

// Passport config
require('./src/controllers/authController'); // To initialize passport strategies

// ─── Security Middleware ───────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginOpenerPolicy: false
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Passport middleware
app.use(passport.initialize());

// ─── Rate Limiting ─────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' }
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts, please try again later.' }
});
app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

// ─── Body Parsers ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Logger ────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Static Files (uploads) ────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── API Routes ────────────────────────────────────────────────
app.use('/api/auth',       require('./src/routes/authRoutes'));
app.use('/api/citizens',   require('./src/routes/citizenRoutes'));
app.use('/api/complaints', require('./src/routes/complaintRoutes'));
app.use('/api/admin',      require('./src/routes/adminRoutes'));
app.use('/api/officers',   require('./src/routes/officerRoutes'));
app.use('/api/analytics',  require('./src/routes/analyticsRoutes'));

// ─── Health Check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'SURAKSHA API is running',
    version: '1.0.0',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// ─── Test DB ───────────────────────────────────────────────────
app.get('/api/test-db', async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const count = await db.collection('citizens').countDocuments();
    res.json({ success: true, citizenCount: count });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Test Register ─────────────────────────────────────────────
app.post('/api/test-register', (req, res) => {
  console.log('Test register body:', req.body);
  res.json({ success: true, received: req.body });
});

// ─── Test Bcrypt ───────────────────────────────────────────────
app.post('/api/test-bcrypt', async (req, res) => {
  try {
    const { password } = req.body;
    const salt = await require('bcryptjs').genSalt(12);
    const hashed = await require('bcryptjs').hash(password, salt);
    res.json({ success: true, hashed });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Test JWT ───────────────────────────────────────────────────
app.post('/api/test-jwt', (req, res) => {
  try {
    const jwt = require('./src/utils/jwt');
    const token = jwt.generateToken('507f1f77bcf86cd799439011', 'citizen');
    res.json({ success: true, token });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── 404 Handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── Global Error Handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ─── Database + Server Start ──────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/suraksha_db')
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(PORT, () => {
      console.log(`🚀 SURAKSHA Server running on port ${PORT}`);
      console.log(`📍 API: http://localhost:${PORT}/api`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
