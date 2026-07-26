const express = require('express');
const pool    = require('../../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders — place a new order
router.post('/', authenticate, async (req, res) => {
  const { restaurant_name, items, total_amount, delivery_address, promo_code } = req.body;
  if (!restaurant_name || !items || !total_amount)
    return res.status(400).json({ message: 'Missing required order fields' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Generate order ID
    const orderIdRes = await client.query("SELECT 'CC-' || LPAD(nextval('order_seq')::text, 4, '0') AS id");
    const orderId = orderIdRes.rows[0].id;

    // Insert order
    const result = await client.query(
      `INSERT INTO orders (order_id, user_id, restaurant_name, items_summary, total_amount, delivery_address, promo_code, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'preparing') RETURNING *`,
      [orderId, req.user.id, restaurant_name, JSON.stringify(items), total_amount, delivery_address || '', promo_code || null]
    );

    // Award loyalty points (1 point per R1 spent)
    const pts = Math.floor(total_amount);
    await client.query(
      'UPDATE users SET loyalty_points = loyalty_points + $1 WHERE id=$2',
      [pts, req.user.id]
    );

    await client.query('COMMIT');
    res.status(201).json({ ...result.rows[0], points_earned: pts });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ message: 'Failed to place order' });
  } finally {
    client.release();
  }
});

// GET /api/orders/my — customer's own orders
router.get('/my', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT order_id AS id, restaurant_name AS rest, items_summary AS items,
              'R' || total_amount AS total,
              TO_CHAR(created_at, 'DD Mon YYYY') AS date, status
       FROM orders WHERE user_id=$1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// GET /api/orders/all — admin: all orders
router.get('/all', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.order_id AS id, u.name AS customer, o.restaurant_name AS rest,
              o.items_summary AS items, 'R' || o.total_amount AS total,
              TO_CHAR(o.created_at, 'DD Mon YYYY') AS date, o.status
       FROM orders o JOIN users u ON o.user_id=u.id
       ORDER BY o.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// PUT /api/orders/:id/status — admin: update order status
router.put('/:id/status', authenticate, requireAdmin, async (req, res) => {
  const { status } = req.body;
  const allowed = ['preparing', 'delivery', 'delivered', 'cancelled'];
  if (!allowed.includes(status))
    return res.status(400).json({ message: 'Invalid status' });
  try {
    await pool.query('UPDATE orders SET status=$1 WHERE order_id=$2', [status, req.params.id]);
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status' });
  }
});

module.exports = router;
