/**
 * routes/stats.js — Dashboard Stats & Reports
 *
 * GET /api/stats               → top-level totals
 * GET /api/stats/yearly        → year-by-year breakdown
 * GET /api/stats/purposes      → purpose-wise by year
 * GET /api/stats/years         → distinct years list
 */

'use strict';

const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

// ── Top-level stats ───────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const [[stats]] = await db.query(`
      SELECT
        COUNT(DISTINCT dn.id)                                              AS total_donors,
        COUNT(d.id)                                                        AS total_donations,
        COALESCE(SUM(CASE WHEN d.status='Received' THEN d.amount END), 0) AS total_collected,
        COALESCE(ROUND(AVG(CASE WHEN d.status='Received' THEN d.amount END), 0), 0) AS avg_donation
      FROM donors dn
      LEFT JOIN donations d ON d.donor_id = dn.id
      WHERE dn.is_active = 1
    `);
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
});

// ── Distinct years ────────────────────────────────────────────
router.get('/years', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT DISTINCT fiscal_year FROM donations ORDER BY fiscal_year DESC
    `);
    res.json({ success: true, data: rows.map(r => r.fiscal_year) });
  } catch (err) { next(err); }
});

// ── Year-by-year summary ──────────────────────────────────────
router.get('/yearly', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM v_yearly_summary');
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// ── Purpose-wise by year ──────────────────────────────────────
router.get('/purposes', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        p.purpose_name,
        d.fiscal_year,
        COUNT(d.id)   AS donation_count,
        SUM(d.amount) AS total_amount
      FROM donations d
      JOIN purposes p ON d.purpose_id = p.id
      WHERE d.status = 'Received'
      GROUP BY p.purpose_name, d.fiscal_year
      ORDER BY p.purpose_name, d.fiscal_year
    `);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

module.exports = router;
