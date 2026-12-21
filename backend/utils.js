import jwt from 'jsonwebtoken';

export const fail = (status, message) => Object.assign(new Error(message), { status });
export const positiveInt = (v) => Number.isInteger(v) && v > 0;

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
  next();
}
