const express = require('express');
const pool    = require('../../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/restaurants
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, category AS cat, image_url AS img, rating,
              reviews, delivery_time AS time, delivery_fee AS delivery,
              description AS desc, badge, badge_class AS "badgeCls", is_promo AS promo
       FROM restaurants
       WHERE is_active = true
       ORDER BY rating DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch restaurants' });
  }
});

// GET /api/restaurants/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, category AS cat, image_url AS img, rating,
              reviews, delivery_time AS time, delivery_fee AS delivery,
              description AS desc, badge, badge_class AS "badgeCls", is_promo AS promo
       FROM restaurants WHERE id=$1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Restaurant not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch restaurant' });
  }
});

// POST /api/restaurants (admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  const { name, cat, img, rating, reviews, time, delivery, desc, badge, badgeCls, promo } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO restaurants (name, category, image_url, rating, reviews, delivery_time, delivery_fee, description, badge, badge_class, is_promo)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [name, cat, img, rating||4.5, reviews||0, time||'20–30', delivery||'R15', desc, badge||'', badgeCls||'', promo||false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create restaurant' });
  }
});

// PUT /api/restaurants/:id (admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  const { name, cat, img, rating, reviews, time, delivery, desc, badge, badgeCls, promo } = req.body;
  try {
    const result = await pool.query(
      `UPDATE restaurants SET name=$1, category=$2, image_url=$3, rating=$4, reviews=$5,
       delivery_time=$6, delivery_fee=$7, description=$8, badge=$9, badge_class=$10, is_promo=$11
       WHERE id=$12 RETURNING *`,
      [name, cat, img, rating, reviews, time, delivery, desc, badge, badgeCls, promo, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update restaurant' });
  }
});

// DELETE /api/restaurants/:id (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await pool.query('UPDATE restaurants SET is_active=false WHERE id=$1', [req.params.id]);
    res.json({ message: 'Restaurant removed' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete restaurant' });
  }
});

module.exports = router;
