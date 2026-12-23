// api.js - every call to the backend lives here
// VITE_API_URL is baked in at build time. If it is missing, the live site falls back to the
// deployed API and local development falls back to localhost.
const FALLBACK = import.meta.env.PROD ? 'https://petshelter-server.vercel.app' : 'http://localhost:3000';
const BASE = (import.meta.env.VITE_API_URL || FALLBACK).replace(/\/$/, '');

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong (' + res.status + ')');
  return data;
}

export const getPets = (species) => request('/api/pets' + (species && species !== 'All' ? '?species=' + species : ''));
export const getStats = () => request('/api/pets/stats');
export const addPet = (pet) => request('/api/pets', { method: 'POST', body: JSON.stringify(pet) });
export const updatePet = (id, fields) => request('/api/pets/' + id, { method: 'PATCH', body: JSON.stringify(fields) });
export const deletePet = (id) => request('/api/pets/' + id, { method: 'DELETE' });
