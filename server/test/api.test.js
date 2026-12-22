// Runs the real routes against a tiny in-memory fake of the Supabase client.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

let rows, nextId;
function reset() {
  rows = [
    { id: 1, name: 'Mishu', species: 'Cat', age: 2, arrival_date: '2026-09-12', status: 'Available', notes: 'Loves fish', created_at: 'x' },
    { id: 2, name: 'Tommy', species: 'Dog', age: 4, arrival_date: '2026-08-01', status: 'Adopted', notes: 'Very loyal', created_at: 'x' },
    { id: 3, name: 'Coco', species: 'Rabbit', age: 1, arrival_date: '2026-10-02', status: 'Available', notes: '', created_at: 'x' },
    { id: 4, name: 'Mitthu', species: 'Bird', age: 3, arrival_date: '2026-07-20', status: 'Available', notes: 'Talks a lot', created_at: 'x' },
  ];
  nextId = 5;
}
function fake() {
  return {
    from() {
      const q = { op: 'select', filters: [], payload: null };
      const run = () => {
        let hit = rows.filter((r) => q.filters.every(([k, v]) => r[k] === v));
        if (q.op === 'insert') { const r = { id: nextId++, status: 'Available', notes: '', age: null, arrival_date: null, created_at: 'now', ...q.payload }; rows.push(r); hit = [r]; }
        if (q.op === 'update') hit.forEach((r) => Object.assign(r, q.payload));
        if (q.op === 'delete') rows = rows.filter((r) => !hit.includes(r));
        return hit;
      };
      const b = {
        select() { return b; }, order() { return b; },
        eq(k, v) { q.filters.push([k, v]); return b; },
        insert(p) { q.op = 'insert'; q.payload = p; return b; },
        update(p) { q.op = 'update'; q.payload = p; return b; },
        delete() { q.op = 'delete'; return b; },
        single() { return Promise.resolve({ data: run()[0], error: null }); },
        maybeSingle() { return Promise.resolve({ data: run()[0] || null, error: null }); },
        then(ok, bad) { return Promise.resolve({ data: run(), error: null }).then(ok, bad); },
      };
      return b;
    },
  };
}
const dbPath = require.resolve('../db');
require(dbPath);
require.cache[dbPath].exports.supabase = fake;
const app = require('../app');

let server, base;
test.before(async () => { server = app.listen(0); base = 'http://localhost:' + server.address().port; });
test.after(() => server.close());
test.beforeEach(reset);

const call = async (method, url, body) => {
  const res = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, body: await res.json() };
};

test('GET list returns 200 with camelCase', async () => {
  const r = await call('GET', '/api/pets');
  assert.equal(r.status, 200); assert.equal(r.body.length, 4); assert.equal(r.body[0].arrivalDate, '2026-09-12');
});
test('filters by species and status', async () => {
  assert.equal((await call('GET', '/api/pets?species=Cat')).body.length, 1);
  assert.equal((await call('GET', '/api/pets?status=Available')).body.length, 3);
});
test('stats is not read as an id', async () => {
  const r = await call('GET', '/api/pets/stats');
  assert.deepEqual(r.body, { total: 4, available: 3, adopted: 1 });
});
test('GET one: 200, 404 missing, 404 not a number', async () => {
  assert.equal((await call('GET', '/api/pets/1')).status, 200);
  assert.equal((await call('GET', '/api/pets/99')).status, 404);
  assert.equal((await call('GET', '/api/pets/abc')).status, 404);
});
test('POST creates with 201', async () => {
  const r = await call('POST', '/api/pets', { name: ' Rex ', species: 'Dog', age: 3, arrivalDate: '2026-01-05' });
  assert.equal(r.status, 201); assert.equal(r.body.name, 'Rex'); assert.equal(r.body.status, 'Available');
});
test('POST validation gives 400 + message', async () => {
  const bad = [
    {}, { name: '   ', species: 'Cat' }, { name: 'A', species: 'Fish' },
    { name: 'A', species: 'Cat', age: 31 }, { name: 'A', species: 'Cat', age: 2.5 }, { name: 'A', species: 'Cat', age: -1 },
    { name: 'A', species: 'Cat', arrivalDate: '12/09/2026' }, { name: 'A', species: 'Cat', arrivalDate: '2099-01-01' },
    { name: 'A', species: 'Cat', arrivalDate: '2026-02-31' }, { name: 'A', species: 'Cat', status: 'Gone' },
  ];
  for (const b of bad) { const r = await call('POST', '/api/pets', b); assert.equal(r.status, 400, JSON.stringify(b)); assert.ok(r.body.message); }
});
test('PATCH changes only sent fields', async () => {
  const r = await call('PATCH', '/api/pets/1', { status: 'Adopted' });
  assert.equal(r.status, 200); assert.equal(r.body.status, 'Adopted'); assert.equal(r.body.name, 'Mishu');
});
test('PATCH errors: 400 nothing, 400 bad value, 404', async () => {
  const none = await call('PATCH', '/api/pets/1', { foo: 1 });
  assert.equal(none.status, 400); assert.equal(none.body.message, 'Nothing to update');
  assert.equal((await call('PATCH', '/api/pets/1', { age: 99 })).status, 400);
  assert.equal((await call('PATCH', '/api/pets/99', { status: 'Adopted' })).status, 404);
  assert.equal((await call('PATCH', '/api/pets/abc', { status: 'Adopted' })).status, 404);
});
test('DELETE: 200 then 404', async () => {
  assert.equal((await call('DELETE', '/api/pets/2')).status, 200);
  assert.equal((await call('DELETE', '/api/pets/2')).status, 404);
  assert.equal((await call('DELETE', '/api/pets/xyz')).status, 404);
});
