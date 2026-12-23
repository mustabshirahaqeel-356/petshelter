// db.js - the Supabase connection and the snake_case <-> camelCase mapping
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

let client;
function supabase() {
  if (!client) {
    const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
    const SUPABASE_SERVICE_KEY = (process.env.SUPABASE_SERVICE_KEY || '').trim();
    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
      const missing = [!SUPABASE_URL && 'SUPABASE_URL', !SUPABASE_SERVICE_KEY && 'SUPABASE_SERVICE_KEY'].filter(Boolean);
      throw new Error('Missing setting(s): ' + missing.join(', ') + ' (set them in .env or the host settings)');
    }
    client = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
  }
  return client;
}

// table row (arrival_date) -> API object (arrivalDate)
function toApi(row) {
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    age: row.age,
    arrivalDate: row.arrival_date,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

// API fields (arrivalDate) -> table columns (arrival_date)
function toDb(fields) {
  const map = { arrivalDate: 'arrival_date' };
  const out = {};
  for (const [key, value] of Object.entries(fields)) out[map[key] || key] = value;
  return out;
}

module.exports = { supabase, toApi, toDb };
