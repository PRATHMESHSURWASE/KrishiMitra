import express from 'express';
import { z } from 'zod';
import {
  registerUser,
  loginUser,
  requestPasswordReset,
  resetPassword,
  sanitizeUser,
} from '../services/authService.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  mobile: z.string().regex(/^[0-9]{10}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().email().optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  preferredLanguage: z
    .enum(['en', 'hi', 'mr', 'gu', 'pa', 'bn', 'ta', 'te', 'kn', 'ml'])
    .optional(),
});

router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, error: parsed.error.issues[0].message });
    }
    const result = await registerUser(parsed.data);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { mobile, password } = req.body || {};
    if (!mobile || !password) {
      return res.status(400).json({ success: false, error: 'Mobile number and password are required.' });
    }
    const result = await loginUser({ mobile: String(mobile).trim(), password });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const { mobile } = req.body || {};
    if (!mobile || !/^[0-9]{10}$/.test(String(mobile).trim())) {
      return res.status(400).json({ success: false, error: 'Enter a valid 10-digit mobile number.' });
    }
    const result = await requestPasswordReset({ mobile: String(mobile).trim() });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { mobile, resetCode, newPassword } = req.body || {};
    if (!mobile || !resetCode || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Mobile, 6-digit reset code, and new password (min 6 chars) are required.',
      });
    }
    const result = await resetPassword({ mobile: String(mobile).trim(), resetCode: String(resetCode).trim(), newPassword });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ success: true, data: { user: sanitizeUser(req.user) } });
});

export default router;
