// app.js - builds the Express app (no listen here, so tests and Vercel can reuse it)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const petsRouter = require('./routes/pets');

const app = express();

const allowed = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
app.use(cors({ origin: [allowed, 'http://localhost:5173'], methods: ['GET', 'POST', 'PATCH', 'DELETE'] }));
app.use(express.json());

app.get(['/', '/api'], (req, res) => res.json({ message: 'Pet Shelter API is running', pets: '/api/pets' }));
app.use('/api/pets', petsRouter);

// bad JSON body -> 400, anything else unknown -> 404 / 500
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Request body is not valid JSON' });
  res.status(500).json({ message: 'Server error' });
});

module.exports = app;
