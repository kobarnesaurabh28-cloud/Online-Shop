import { Router } from 'express';
import { pool } from '../db.js';
import { fail } from '../utils.js';

const router = Router();
const SELECT = `SELECT p.*, i.stock_qty FROM products p
  JOIN inventory i ON i.product_id = p.id WHERE p.is_active = TRUE`;

router.get('/', async (req, res) => {
  const search = `%${req.query.search || ''}%`;
  const [rows] = await pool.query(`${SELECT} AND (p.name LIKE ? OR p.category LIKE ?) ORDER BY p.name`, [search, search]);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [[product]] = await pool.query(`${SELECT} AND p.id = ?`, [req.params.id]);
  if (!product) throw fail(404, 'Product not found');
  res.json(product);
});

export default router;
