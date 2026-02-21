/**
 * routes/donations.js — Donations CRUD
 *
 * GET    /api/donations            → all donations (optional ?year=)
 * GET    /api/donations/:id        → single donation
 * POST   /api/donations            → create donation
 * DELETE /api/donations/:id        → delete donation
 */

'use strict';

const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

// ── GET all donations ─────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const { year, purpose, mode, status } = req.query;

    let sql    = 'SELECT * FROM v_donations_full WHERE 1=1';
    const params = [];

    if (year)    { sql += ' AND fiscal_year = ?';     params.push(year); }
    if (purpose) { sql += ' AND purpose = ?';         params.push(purpose); }
    if (mode)    { sql += ' AND payment_mode = ?';    params.push(mode); }
    if (status)  { sql += ' AND status = ?';          params.push(status); }

    sql += ' ORDER BY donation_date DESC, id DESC';

    const [rows] = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// ── GET single donation ───────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM v_donations_full WHERE id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: 'Donation not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { next(err); }
});

// ── POST create donation ──────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { donor_id, donation_date, amount, payment_mode,
            purpose, transaction_ref, status, remarks } = req.body;

    if (!donor_id)         return res.status(400).json({ success: false, error: 'donor_id is required' });
    if (!donation_date)    return res.status(400).json({ success: false, error: 'donation_date is required' });
    if (!amount || amount <= 0) return res.status(400).json({ success: false, error: 'amount must be > 0' });

    // Validate donor exists
    const [donorCheck] = await db.query(
      'SELECT id FROM donors WHERE id = ? AND is_active = 1', [donor_id]
    );
    if (!donorCheck.length) return res.status(404).json({ success: false, error: 'Donor not found' });

    // Resolve or create purpose
    const purposeName = purpose || 'General';
    let [purposeRows] = await db.query(
      'SELECT id FROM purposes WHERE purpose_name = ?', [purposeName]
    );
    let purposeId;
    if (purposeRows.length) {
      purposeId = purposeRows[0].id;
    } else {
      const [ins] = await db.query('INSERT INTO purposes (purpose_name) VALUES (?)', [purposeName]);
      purposeId = ins.insertId;
    }

    // Auto-generate codes
    const [[{ maxId }]] = await db.query('SELECT MAX(id) AS maxId FROM donations');
    const nextNum      = (maxId || 0) + 1;
    const donationCode = 'DON-' + String(nextNum).padStart(3, '0');
    const receiptNo    = 'RCP-' + String(nextNum).padStart(3, '0');
    const fiscalYear   = new Date(donation_date).getFullYear();

    const [result] = await db.query(`
      INSERT INTO donations
        (donation_code, donor_id, purpose_id, donation_date, fiscal_year,
         amount, payment_mode, transaction_ref, status, receipt_no, remarks)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `, [donationCode, donor_id, purposeId, donation_date, fiscalYear,
        parseFloat(amount), payment_mode || 'Cash', transaction_ref || null,
        status || 'Received', receiptNo, remarks || null]);

    res.status(201).json({
      success:        true,
      id:             result.insertId,
      donation_code:  donationCode,
      receipt_no:     receiptNo,
    });
  } catch (err) { next(err); }
});

// ── DELETE donation ───────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM donations WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Donation not found' });
    }
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
