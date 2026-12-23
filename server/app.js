// app.js - builds the Express app (no listen here, so tests and Vercel can reuse it)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const petsRouter = require('./routes/pets');

const app = express();

// Allowed websites: FRONTEND_URL (comma-separated, no trailing slash), the live site, and local dev.
const allowed = [
  ...(process.env.FRONTEND_URL || '').split(','),
  'https://petshelter-client.vercel.app',
  'http://localhost:5173',
].map((u) => u.trim().replace(/\/$/, '')).filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => callback(null, !origin || allowed.includes(origin)),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json());

app.get(['/', '/api'], (req, res) => res.json({ message: 'Pet Shelter API is running', pets: '/api/pets' }));
// Shows only whether settings exist (never their values) to help debug deployments.
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    hasSupabaseUrl: Boolean((process.env.SUPABASE_URL || '').trim()),
    hasSupabaseServiceKey: Boolean((process.env.SUPABASE_SERVICE_KEY || '').trim()),
    supabaseSettingNamesSeen: Object.keys(process.env).filter((k) => k.toUpperCase().includes('SUPABASE')),
    vercelEnvironment: process.env.VERCEL_ENV || null,
  });
});
app.use('/api/pets', petsRouter);

// bad JSON body -> 400, anything else unknown -> 404 / 500
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Request body is not valid JSON' });
  res.status(500).json({ message: 'Server error' });
});

module.exports = app;
