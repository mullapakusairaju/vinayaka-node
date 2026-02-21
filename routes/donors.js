/**
 * routes/donors.js — Donors CRUD
 *
 * GET    /api/donors           → all donors with totals
 * GET    /api/donors/:id       → single donor + donation history
 * POST   /api/donors           → create donor
 * PUT    /api/donors/:id       → update donor
 * DELETE /api/donors/:id       → soft-delete donor
 */

'use strict';

const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

// ── GET all donors ────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        d.id,
        d.donor_code,
        d.first_name,
        d.last_name,
        d.phone,
        d.email,
        dt.type_name                          AS donor_type,
        d.city,
        d.address,
        d.is_active,
        d.created_at,
        COALESCE(SUM(don.amount), 0)          AS total_donated,
        COUNT(don.id)                         AS donation_count
      FROM donors d
      JOIN donor_types dt ON d.donor_type_id = dt.id
      LEFT JOIN donations don
        ON don.donor_id = d.id AND don.status = 'Received'
      WHERE d.is_active = 1
      GROUP BY d.id
      ORDER BY d.first_name, d.last_name
    `);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// ── GET single donor + history ────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT d.*, dt.type_name AS donor_type
      FROM donors d
      JOIN donor_types dt ON d.donor_type_id = dt.id
      WHERE d.id = ? AND d.is_active = 1
    `, [req.params.id]);

    if (!rows.length) return res.status(404).json({ success: false, error: 'Donor not found' });

    const [donations] = await db.query(`
      SELECT don.*, p.purpose_name AS purpose
      FROM donations don
      JOIN purposes p ON don.purpose_id = p.id
      WHERE don.donor_id = ?
      ORDER BY don.donation_date DESC
    `, [req.params.id]);

    res.json({ success: true, data: { ...rows[0], donations } });
  } catch (err) { next(err); }
});

// ── POST create donor ─────────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { first_name, last_name, phone, email, donor_type, city, address } = req.body;

    if (!first_name?.trim()) {
      return res.status(400).json({ success: false, error: 'first_name is required' });
    }

    // Resolve donor type ID
    const [typeRows] = await db.query(
      'SELECT id FROM donor_types WHERE type_name = ?',
      [donor_type || 'Individual']
    );
    const typeId = typeRows[0]?.id || 1;

    // Auto-generate donor_code
    const [[{ maxId }]] = await db.query('SELECT MAX(id) AS maxId FROM donors');
    const nextNum = (maxId || 0) + 1;
    const donorCode = 'DNR-' + String(nextNum).padStart(3, '0');

    const [result] = await db.query(`
      INSERT INTO donors
        (donor_code, first_name, last_name, phone, email, donor_type_id, city, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [donorCode, first_name.trim(), last_name || null, phone || null,
        email || null, typeId, city || null, address || null]);

    res.status(201).json({ success: true, id: result.insertId, donor_code: donorCode });
  } catch (err) { next(err); }
});

// ── PUT update donor ──────────────────────────────────────────
router.put('/:id', async (req, res, next) => {
  try {
    const { first_name, last_name, phone, email, donor_type, city, address } = req.body;

    const [typeRows] = await db.query(
      'SELECT id FROM donor_types WHERE type_name = ?',
      [donor_type || 'Individual']
    );
    const typeId = typeRows[0]?.id || 1;

    await db.query(`
      UPDATE donors SET
        first_name     = COALESCE(?, first_name),
        last_name      = ?,
        phone          = ?,
        email          = ?,
        donor_type_id  = ?,
        city           = ?,
        address        = ?
      WHERE id = ?
    `, [first_name?.trim() || null, last_name || null, phone || null,
        email || null, typeId, city || null, address || null, req.params.id]);

    res.json({ success: true });
  } catch (err) { next(err); }
});

// ── DELETE soft-delete donor ──────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('UPDATE donors SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
