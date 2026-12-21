import { Router } from 'express';
import { pool, transaction } from '../db.js';
import { fail, requireAuth, requireAdmin } from '../utils.js';

const router = Router();
router.use(requireAuth, requireAdmin);

function readProduct(body = {}) {
  const name = String(body.name || '').trim();
  const category = String(body.category || '').trim();
  const price = Number(body.price);
  const stock = Number(body.stock_qty);
  if (!name || !category || !(price > 0) || !Number.isInteger(stock) || stock < 0)
    throw fail(400, 'Name, category, a price above 0 and a whole-number stock are required');
  return { fields: [name, body.description || '', category, price, body.image_url || null], stock };
}

router.post('/products', async (req, res) => {
  const { fields, stock } = readProduct(req.body);
  const id = await transaction(async (db) => {
    const [r] = await db.query('INSERT INTO products (name, description, category, price, image_url) VALUES (?, ?, ?, ?, ?)', fields);
    await db.query('INSERT INTO inventory (product_id, stock_qty) VALUES (?, ?)', [r.insertId, stock]);
    return r.insertId;
  });
  res.status(201).json({ id });
});

router.put('/products/:id', async (req, res) => {
  const { fields, stock } = readProduct(req.body);
  await transaction(async (db) => {
    const [r] = await db.query('UPDATE products SET name=?, description=?, category=?, price=?, image_url=? WHERE id=?', [...fields, req.params.id]);
    if (!r.affectedRows) throw fail(404, 'Product not found');
    await db.query('UPDATE inventory SET stock_qty=? WHERE product_id=?', [stock, req.params.id]);
  });
  res.json({ ok: true });
});

// Soft delete, so old orders still show the product
router.delete('/products/:id', async (req, res) => {
  await pool.query('UPDATE products SET is_active = FALSE WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

router.get('/orders', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT o.*, u.name AS customer, p.method, p.status AS payment_status
     FROM orders o JOIN users u ON u.id = o.user_id JOIN payments p ON p.order_id = o.id ORDER BY o.id DESC`
  );
  res.json(rows);
});

const NEXT = { PLACED: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['SHIPPED', 'CANCELLED'], SHIPPED: ['DELIVERED'], DELIVERED: [], CANCELLED: [] };

router.put('/orders/:id/status', async (req, res) => {
  const status = req.body?.status;
  await transaction(async (db) => {
    const [[order]] = await db.query('SELECT status FROM orders WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!order) throw fail(404, 'Order not found');
    if (!NEXT[order.status].includes(status)) throw fail(409, `Cannot change ${order.status} to ${status}`);
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    if (status === 'CANCELLED') {
      await db.query(
        `UPDATE inventory i JOIN order_items oi ON oi.product_id = i.product_id
         SET i.stock_qty = i.stock_qty + oi.quantity WHERE oi.order_id = ?`,
        [req.params.id]
      );
      await db.query(`UPDATE payments SET status = IF(status = 'PAID', 'REFUNDED', 'CANCELLED') WHERE order_id = ?`, [req.params.id]);
    }
    if (status === 'DELIVERED') await db.query(`UPDATE payments SET status = 'PAID' WHERE order_id = ?`, [req.params.id]);
  });
  res.json({ ok: true });
});

export default router;
