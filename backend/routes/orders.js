import { Router } from 'express';
import { pool, transaction } from '../db.js';
import { fail, requireAuth } from '../utils.js';

const router = Router();
router.use(requireAuth);

router.post('/', async (req, res) => {
  const address = String(req.body?.address || '').trim();
  const method = req.body?.method;
  if (address.length < 10 || address.length > 500) throw fail(400, 'Enter a full delivery address (10 to 500 characters)');
  if (!['COD', 'UPI', 'CARD'].includes(method)) throw fail(400, 'Choose a payment method');

  const orderId = await transaction(async (db) => {
    // FOR UPDATE locks these rows so two buyers cannot take the same last item
    const [items] = await db.query(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.is_active, i.stock_qty
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       JOIN inventory i ON i.product_id = p.id
       WHERE c.user_id = ? ORDER BY c.product_id FOR UPDATE`,
      [req.user.id]
    );
    if (!items.length) throw fail(400, 'Your cart is empty');
    for (const item of items) {
      if (!item.is_active || item.quantity > item.stock_qty)
        throw fail(409, `${item.name} is not available in that quantity`);
    }
    // Total is calculated from database prices, in paise to avoid rounding errors
    const total = items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0) / 100;
    const [order] = await db.query('INSERT INTO orders (user_id, total, address) VALUES (?, ?, ?)', [req.user.id, total, address]);
    for (const item of items) {
      await db.query('INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [order.insertId, item.product_id, item.quantity, item.price]);
      await db.query('UPDATE inventory SET stock_qty = stock_qty - ? WHERE product_id = ?', [item.quantity, item.product_id]);
    }
    // Demo only: UPI and Card are marked paid without contacting any gateway
    await db.query('INSERT INTO payments (order_id, method, status) VALUES (?, ?, ?)',
      [order.insertId, method, method === 'COD' ? 'PENDING' : 'PAID']);
    await db.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    return order.insertId;
  });
  res.status(201).json({ orderId });
});

const SELECT = `SELECT o.*, p.method, p.status AS payment_status
  FROM orders o JOIN payments p ON p.order_id = o.id WHERE o.user_id = ?`;

router.get('/', async (req, res) => {
  const [rows] = await pool.query(`${SELECT} ORDER BY o.id DESC`, [req.user.id]);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [[order]] = await pool.query(`${SELECT} AND o.id = ?`, [req.user.id, req.params.id]);
  if (!order) throw fail(404, 'Order not found');
  const [items] = await pool.query(
    `SELECT oi.quantity, oi.unit_price, p.name FROM order_items oi
     JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?`,
    [order.id]
  );
  res.json({ ...order, items });
});

export default router;
