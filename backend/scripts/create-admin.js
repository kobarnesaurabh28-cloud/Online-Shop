import bcrypt from 'bcryptjs';
import { pool } from '../db.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');

await pool.query(
  `INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', ?, ?, 'admin')`,
  [ADMIN_EMAIL.toLowerCase(), await bcrypt.hash(ADMIN_PASSWORD, 10)]
);
console.log('Admin created');
await pool.end();
