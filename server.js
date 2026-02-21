/**
 * server.js — Express Application Entry Point
 * Vinayaka Chavithi Donations Management System
 *
 * Start:  node server.js
 * Dev:    npx nodemon server.js
 */

'use strict';

require('dotenv').config();

const express      = require('express');
const cors         = require('cors');
const path         = require('path');
const errorHandler = require('./middleware/errorHandler');

// ── Routes ────────────────────────────────────────────────────
const donorsRoute    = require('./routes/donors');
const donationsRoute = require('./routes/donations');
const statsRoute     = require('./routes/stats');
const lookupRoute    = require('./routes/lookup');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Serve frontend (public/) as static files ─────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── API Routes ────────────────────────────────────────────────
app.use('/api/donors',    donorsRoute);
app.use('/api/donations', donationsRoute);
app.use('/api/stats',     statsRoute);
app.use('/api/lookup',    lookupRoute);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Catch-all: serve index.html for any non-API route ────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Global error handler ──────────────────────────────────────
app.use(errorHandler);

// ── Start server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('🐘  Vinayaka Chavithi Donations System');
  console.log(`🚀  Server running  →  http://localhost:${PORT}`);
  console.log(`📡  API base        →  http://localhost:${PORT}/api`);
  console.log('');
});
