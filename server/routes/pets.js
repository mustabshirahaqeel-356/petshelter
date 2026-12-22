// routes/pets.js - the six pet routes
const express = require('express');
const { supabase, toApi, toDb } = require('../db');
const { SPECIES, STATUSES, validatePet, parseId } = require('../validate');

const router = express.Router();
const fail500 = (res, error) => res.status(500).json({ message: 'Server error: ' + (error.message || error) });
const notFound = (res) => res.status(404).json({ message: 'Pet not found' });

// GET /api/pets?species=Cat&status=Available
router.get('/', async (req, res) => {
  try {
    const { species, status } = req.query;
    let query = supabase().from('pets').select('*').order('id', { ascending: true });
    if (species && SPECIES.includes(species)) query = query.eq('species', species);
    if (status && STATUSES.includes(status)) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) return fail500(res, error);
    res.status(200).json(data.map(toApi));
  } catch (e) {
    fail500(res, e);
  }
});

// GET /api/pets/stats  (must stay ABOVE /:id, or "stats" would be read as an id)
router.get('/stats', async (req, res) => {
  try {
    const { data, error } = await supabase().from('pets').select('status');
    if (error) return fail500(res, error);
    const available = data.filter((p) => p.status === 'Available').length;
    const adopted = data.filter((p) => p.status === 'Adopted').length;
    res.status(200).json({ total: data.length, available, adopted });
  } catch (e) {
    fail500(res, e);
  }
});

// GET /api/pets/:id
router.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return notFound(res);
  try {
    const { data, error } = await supabase().from('pets').select('*').eq('id', id).maybeSingle();
    if (error) return fail500(res, error);
    if (!data) return notFound(res);
    res.status(200).json(toApi(data));
  } catch (e) {
    fail500(res, e);
  }
});

// POST /api/pets
router.post('/', async (req, res) => {
  const { error: invalid, data: fields } = validatePet(req.body, 'create');
  if (invalid) return res.status(400).json({ message: invalid });
  try {
    const { data, error } = await supabase().from('pets').insert(toDb(fields)).select().single();
    if (error) return fail500(res, error);
    res.status(201).json(toApi(data));
  } catch (e) {
    fail500(res, e);
  }
});

// PATCH /api/pets/:id  (only the fields sent change)
router.patch('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return notFound(res);
  const { error: invalid, data: fields } = validatePet(req.body, 'update');
  if (invalid) return res.status(400).json({ message: invalid });
  try {
    const { data, error } = await supabase().from('pets').update(toDb(fields)).eq('id', id).select().maybeSingle();
    if (error) return fail500(res, error);
    if (!data) return notFound(res);
    res.status(200).json(toApi(data));
  } catch (e) {
    fail500(res, e);
  }
});

// DELETE /api/pets/:id
router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return notFound(res);
  try {
    const { data, error } = await supabase().from('pets').delete().eq('id', id).select().maybeSingle();
    if (error) return fail500(res, error);
    if (!data) return notFound(res);
    res.status(200).json({ message: 'Pet deleted', pet: toApi(data) });
  } catch (e) {
    fail500(res, e);
  }
});

module.exports = router;
