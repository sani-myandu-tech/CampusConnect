const express = require('express');
const pool    = require('../../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/menu
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, category AS cat, name, description AS desc,
              price, image_url AS img, is_popular AS popular
       FROM menu_items
       WHERE is_available = true
       ORDER BY category, name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch menu' });
  }
});

// GET /api/menu/categories
router.get('/categories', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT DISTINCT category FROM menu_items WHERE is_available=true ORDER BY category'
    );
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
});

// POST /api/menu (admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  const { cat, name, desc, price, img, popular } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO menu_items (category, name, description, price, image_url, is_popular)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [cat, name, desc, price, img, popular||false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create menu item' });
  }
});

// PUT /api/menu/:id (admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  const { cat, name, desc, price, img, popular } = req.body;
  try {
    const result = await pool.query(
      `UPDATE menu_items SET category=$1, name=$2, description=$3, price=$4,
       image_url=$5, is_popular=$6 WHERE id=$7 RETURNING *`,
      [cat, name, desc, price, img, popular, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update menu item' });
  }
});

// DELETE /api/menu/:id (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await pool.query('UPDATE menu_items SET is_available=false WHERE id=$1', [req.params.id]);
    res.json({ message: 'Menu item removed' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete menu item' });
  }
});

module.exports = router;
