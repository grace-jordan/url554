import process from 'node:process';
import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import ShortUrl from '../models/ShortUrl.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

function makeShortUrl(req, shortCode) {
  const baseUrl = process.env.PUBLIC_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/${shortCode}`;
}

function serializeUrl(req, url) {
  return {
    id: url._id.toString(),
    shortCode: url.shortCode,
    shortUrl: makeShortUrl(req, url.shortCode),
    originalUrl: url.originalUrl,
    clicks: url.clicks,
    createdAt: url.createdAt,
  };
}

router.post('/', optionalAuth, asyncHandler(async (req, res) => {
  const input = typeof req.body.originalUrl === 'string' ? req.body.originalUrl.trim() : '';
  if (!input || input.length > 2048) return res.status(400).json({ message: 'Enter a URL under 2,048 characters.' });

  let parsedUrl;
  try {
    parsedUrl = new URL(input);
  } catch {
    return res.status(400).json({ message: 'Enter a complete URL, including https://.' });
  }
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return res.status(400).json({ message: 'Only http and https URLs can be shortened.' });
  }

  let url;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const shortCode = randomBytes(5).toString('base64url');
    try {
      url = await ShortUrl.create({ shortCode, originalUrl: parsedUrl.toString(), owner: req.userId || null });
      break;
    } catch (error) {
      if (error.code !== 11000 || attempt === 2) throw error;
    }
  }

  return res.status(201).json({ url: serializeUrl(req, url) });
}));

router.get('/', requireAuth, asyncHandler(async (req, res) => {
  const urls = await ShortUrl.find({ owner: req.userId }).sort({ createdAt: -1 }).limit(500);
  return res.json({ urls: urls.map((url) => serializeUrl(req, url)) });
}));

router.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Short URL not found.' });
  const deletedUrl = await ShortUrl.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!deletedUrl) return res.status(404).json({ message: 'Short URL not found.' });
  return res.status(204).end();
}));

export default router;