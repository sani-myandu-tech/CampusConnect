const express = require('express');
const pool    = require('../../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/promos/validate — customer validates a code at checkout
router.post('/validate', authenticate, async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ message: 'Code is required' });
  try {
    const result = await pool.query(
      `SELECT * FROM promo_codes WHERE code=$1 AND is_active=true`,
      [code.toUpperCase().trim()]
    );
    if (!result.rows.length)
      return res.status(404).json({ message: 'Invalid or expired promo code' });
    const promo = result.rows[0];
    res.json({ code: promo.code, discount: promo.discount_amount, min_order: promo.min_order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to validate promo code' });
  }
});

// GET /api/promos — admin: list all promo codes
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM promo_codes ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch promos' });
  }
});

// POST /api/promos — admin: create promo
router.post('/', authenticate, requireAdmin, async (req, res) => {
  const { code, discount, min_order } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO promo_codes (code, discount_amount, min_order, is_active)
       VALUES ($1,$2,$3,true) RETURNING *`,
      [code.toUpperCase(), discount, min_order || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Promo code already exists' });
    res.status(500).json({ message: 'Failed to create promo' });
  }
});

// PUT /api/promos/:id — admin: update promo
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  const { code, discount, min_order, is_active } = req.body;
  try {
    const result = await pool.query(
      `UPDATE promo_codes SET code=$1, discount_amount=$2, min_order=$3, is_active=$4
       WHERE id=$5 RETURNING *`,
      [code.toUpperCase(), discount, min_order, is_active, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update promo' });
  }
});

// DELETE /api/promos/:id — admin: delete promo
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM promo_codes WHERE id=$1', [req.params.id]);
    res.json({ message: 'Promo deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete promo' });
  }
});

module.exports = router;
