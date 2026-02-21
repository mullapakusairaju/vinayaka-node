/**
 * middleware/errorHandler.js — Global Error Handler
 * Vinayaka Chavithi Donations Management System
 */

'use strict';

function errorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV === 'development';

  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  // MySQL-specific errors
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ success: false, error: 'Duplicate entry — record already exists.' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ success: false, error: 'Referenced record not found.' });
  }

  res.status(err.status || 500).json({
    success: false,
    error:   isDev ? err.message : 'Internal server error',
  });
}

module.exports = errorHandler;
