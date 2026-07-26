const express = require('express');
const pool    = require('../../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (_req, res) => {
  try {
    const [users, orders, revenue, vendors] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM users WHERE role='customer'"),
      pool.query('SELECT COUNT(*) FROM orders'),
      pool.query("SELECT COALESCE(SUM(total_amount),0) AS total FROM orders WHERE status='delivered'"),
      pool.query('SELECT COUNT(*) FROM restaurants WHERE is_active=true'),
    ]);
    res.json({
      total_students: parseInt(users.rows[0].count),
      total_orders:   parseInt(orders.rows[0].count),
      total_revenue:  parseFloat(revenue.rows[0].total),
      active_vendors: parseInt(vendors.rows[0].count),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// GET /api/admin/users
router.get('/users', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, loyalty_points,
              (SELECT COUNT(*) FROM orders WHERE user_id=u.id) AS order_count,
              TO_CHAR(created_at, 'DD Mon YYYY') AS joined
       FROM users u ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// GET /api/admin/top-restaurants
router.get('/top-restaurants', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT restaurant_name AS name,
              COUNT(*) AS orders,
              SUM(total_amount) AS revenue
       FROM orders
       GROUP BY restaurant_name
       ORDER BY orders DESC
       LIMIT 6`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch top restaurants' });
  }
});

// PUT /api/admin/settings — update platform settings (stored in settings table)
router.put('/settings', async (req, res) => {
  const { key, value } = req.body;
  try {
    await pool.query(
      `INSERT INTO settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value=$2`,
      [key, value]
    );
    res.json({ message: 'Setting saved' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save setting' });
  }
});

// GET /api/admin/settings
router.get('/settings', async (_req, res) => {
  try {
    const result = await pool.query('SELECT key, value FROM settings');
    const settings = {};
    result.rows.forEach(r => { settings[r.key] = r.value; });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch settings' });
  }
});

module.exports = router;
