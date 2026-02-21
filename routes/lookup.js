/**
 * routes/lookup.js — Dropdown / Lookup Data
 *
 * GET /api/lookup/all       → donor_types + purposes together
 * GET /api/lookup/types     → donor types only
 * GET /api/lookup/purposes  → purposes only
 */

'use strict';

const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/all', async (req, res, next) => {
  try {
    const [[types], [purposes]] = await Promise.all([
      db.query('SELECT id, type_name FROM donor_types ORDER BY type_name'),
      db.query('SELECT id, purpose_name FROM purposes ORDER BY purpose_name'),
    ]);
    res.json({ success: true, data: { donor_types: types, purposes } });
  } catch (err) { next(err); }
});

router.get('/types', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT id, type_name FROM donor_types ORDER BY type_name');
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

router.get('/purposes', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT id, purpose_name FROM purposes ORDER BY purpose_name');
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

module.exports = router;
