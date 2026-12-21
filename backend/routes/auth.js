import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { fail } from '../utils.js';

const router = Router();

const session = (u) => ({
  token: jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { id: u.id, name: u.name, role: u.role },
});

router.post('/register', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8)
    throw fail(400, 'Enter a name, a valid email and a password of 8+ characters');
  try {
    const [r] = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, await bcrypt.hash(password, 10)]
    );
    res.status(201).json(session({ id: r.insertId, name, role: 'customer' }));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw fail(409, 'Email is already registered');
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const [[user]] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !(await bcrypt.compare(String(req.body?.password || ''), user.password_hash)))
    throw fail(401, 'Wrong email or password');
  res.json(session(user));
});

export default router;
