import { Router, Request, Response, NextFunction } from 'express';
import { pool } from '../db';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
 
export const authRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'safemap-dev-secret';
 
// POST /api/auth/register
authRouter.post('/register', async (req, res) => {
  const { email, name, password } = req.body;
  if (!email || !name || !password) {
    return res.status(400).json({ error: 'email, name, password required' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, name, password) VALUES ($1,$2,$3) RETURNING id, email, name',
      [email, name, hash]
    );
    const user = result.rows[0];
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (err: any) {
    if (err.code === '23505') return res.status(400).json({ error: 'Email already registered' });
    res.status(500).json({ error: 'Registration failed' });
  }
});
 
// POST /api/auth/login
authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch {
    res.status(500).json({ error: 'Login failed' });
  }
});
 
// Middleware: verify JWT token on protected routes
export function authenticate(req: any, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
 
// POST /api/auth/medical — save medical profile (protected)
authRouter.post('/medical', authenticate, async (req: any, res) => {
  const { blood_group, allergies, medications, emergency_name, emergency_phone } = req.body;
  const userId = req.user.userId;
  try {
    await pool.query(
      `INSERT INTO medical_profiles
         (user_id, blood_group, allergies, medications, emergency_name, emergency_phone)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (user_id) DO UPDATE SET
         blood_group=$2, allergies=$3, medications=$4,
         emergency_name=$5, emergency_phone=$6`,
      [userId, blood_group, allergies || [], medications || [], emergency_name, emergency_phone]
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
 
// GET /api/auth/medical — get medical profile (protected)
authRouter.get('/medical', authenticate, async (req: any, res) => {
  const result = await pool.query(
    'SELECT * FROM medical_profiles WHERE user_id=$1',
    [req.user.userId]
  );
  res.json(result.rows[0] || null);
});
