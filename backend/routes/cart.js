import { Router } from 'express';
import { pool } from '../db.js';
import { fail, positiveInt, requireAuth } from '../utils.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.product_id, c.quantity, p.name, p.price FROM cart_items c
     JOIN products p ON p.id = c.product_id WHERE c.user_id = ?`,
    [req.user.id]
  );
  res.json(rows);
});

async function checkStock(productId, quantity) {
  if (!positiveInt(quantity)) throw fail(400, 'Quantity must be 1 or more');
  const [[row]] = await pool.query(
    `SELECT i.stock_qty FROM inventory i JOIN products p ON p.id = i.product_id
     WHERE p.id = ? AND p.is_active = TRUE`,
    [productId]
  );
  if (!row) throw fail(404, 'Product not found');
  if (quantity > row.stock_qty) throw fail(409, `Only ${row.stock_qty} in stock`);
}

router.post('/', async (req, res) => {
  const { productId, quantity = 1 } = req.body || {};
  const [[item]] = await pool.query('SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  const total = (item?.quantity || 0) + quantity;
  await checkStock(productId, total);
  await pool.query(
    'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE quantity = ?',
    [req.user.id, productId, total, total]
  );
  res.status(201).json({ ok: true });
});

router.put('/:productId', async (req, res) => {
  const quantity = req.body?.quantity;
  await checkStock(req.params.productId, quantity);
  await pool.query('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?', [quantity, req.user.id, req.params.productId]);
  res.json({ ok: true });
});

router.delete('/:productId', async (req, res) => {
  await pool.query('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, req.params.productId]);
  res.json({ ok: true });
});

export default router;
