import process from 'node:process';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { connectToDatabase } from './config/database.js';
import ShortUrl from './models/ShortUrl.js';
import authRoutes from './routes/auth.js';
import urlRoutes from './routes/urls.js';
import { asyncHandler } from './middleware/asyncHandler.js';

const app = express();
const distPath = fileURLToPath(new URL('../dist/', import.meta.url));

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters');
}

app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', authRoutes);
app.use('/api/urls', urlRoutes);

app.use(express.static(distPath));

app.get('/:code', asyncHandler(async (req, res) => {
  if (!/^[A-Za-z0-9_-]{6,12}$/.test(req.params.code)) {
    return res.status(404).send('Short URL not found.');
  }

  const url = await ShortUrl.findOneAndUpdate(
    { shortCode: req.params.code },
    { $inc: { clicks: 1 } },
    { new: true },
  );
  if (!url) return res.status(404).send('Short URL not found.');
  return res.redirect(302, url.originalUrl);
}));

app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.status(409).json({ message: 'That username, email, or short code is already in use.' });
  return res.status(error.status || 500).json({ message: error.status ? error.message : 'Something went wrong.' });
});

const port = process.env.PORT || 5000;

connectToDatabase()
  .then(() => app.listen(port, () => console.log(`Server listening on port ${port}`)))
  .catch((error) => {
    console.error('Unable to start server:', error.message);
    process.exit(1);
  });