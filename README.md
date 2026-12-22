# Pet Shelter

Full-stack app to track the pets in a shelter: Supabase (database), Node + Express (API), React + Vite (website).

**Live links** (fill in after deploying)
- App: _your Vercel link_
- API: _your API link_`/api/pets`
- GitHub: https://github.com/mustabshirahaqeel-356/petshelter

## Structure
```
server/   Express API  (server.js, app.js, db.js, validate.js, routes/pets.js)
client/   React website (Vite)
supabase/ schema.sql  (table + 4 sample pets)
```

## API
| Method & path | What it does | Success | Errors |
|---|---|---|---|
| GET /api/pets | List all. Filters: `?species=Cat`, `?status=Available` | 200 | 500 |
| GET /api/pets/stats | `{ total, available, adopted }` | 200 | 500 |
| GET /api/pets/:id | One pet | 200 | 404, 500 |
| POST /api/pets | Add a pet | 201 | 400, 500 |
| PATCH /api/pets/:id | Change only the fields sent | 200 | 400, 404, 500 |
| DELETE /api/pets/:id | Remove a pet | 200 | 404, 500 |

Validation errors return `{ "message": "..." }` with status 400. The API uses camelCase (`arrivalDate`); the table uses `arrival_date`.

## Run it locally
1. Create a Supabase project, open **SQL Editor**, paste and run `supabase/schema.sql`.
2. API:
   ```
   cd server
   cp .env.example .env     # fill in SUPABASE_URL and SUPABASE_SERVICE_KEY
   npm install
   npm start                # http://localhost:3000
   npm test                 # tests use an in-memory fake, no database needed
   ```
3. Website:
   ```
   cd client
   cp .env.example .env     # VITE_API_URL=http://localhost:3000
   npm install
   npm run dev              # http://localhost:5173
   ```

## Deploy
- **API** (Vercel project with root directory `server`, or Render): set `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `FRONTEND_URL` (the website link, no slash at the end).
- **Website** (Vercel project with root directory `client`): set `VITE_API_URL` to the API link (no slash at the end).

Secrets live only in `.env` / the host's settings. `.env` is git-ignored; only `.env.example` is committed.
