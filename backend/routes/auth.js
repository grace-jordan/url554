import process from 'node:process';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, { subject: userId.toString(), expiresIn: '7d' });
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  };
}

router.post('/register', asyncHandler(async (req, res) => {
  const { username, email, firstName, lastName, password } = req.body;
  if (![username, email, firstName, lastName, password].every((value) => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ message: 'Complete all required fields.' });
  }
  if (username.trim().length > 30 || !/^[a-zA-Z0-9_.-]+$/.test(username.trim())) {
    return res.status(400).json({ message: 'Username must be 1-30 characters and use letters, numbers, dots, underscores, or hyphens.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 254) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters.' });
  }

  const normalizedUsername = username.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ $or: [{ username: normalizedUsername }, { email: normalizedEmail }] });
  if (existingUser) return res.status(409).json({ message: 'That username or email is already registered.' });

  const user = await User.create({
    username: normalizedUsername,
    email: normalizedEmail,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    passwordHash: await bcrypt.hash(password, 12),
  });

  return res.status(201).json({ token: createToken(user._id), user: publicUser(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const identity = typeof req.body.identity === 'string' ? req.body.identity.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!identity || !password) return res.status(400).json({ message: 'Enter your username or email and password.' });

  const user = await User.findOne({ $or: [{ username: identity }, { email: identity }] }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Username/email or password is incorrect.' });
  }

  return res.json({ token: createToken(user._id), user: publicUser(user) });
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: 'Account no longer exists.' });
  return res.json({ user: publicUser(user) });
}));

export default router;