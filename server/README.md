# AIR Lab – API server

Express + TypeScript + MongoDB (Mongoose) backend for the AIR Lab website.

## Quick start

From the repo root:

```bash
npm run dev               # website, API and database: http://localhost:5190
npm run dev -- --fresh    # copy the public content from the live site again
npm run dev:live          # website only, showing the live site's content read-only
```

`npm run dev` keeps a private database in `.data/` (the first run downloads MongoDB, about 880 MB). It fills it with a copy of the live site's public content and writes a local admin login to `.data/admin-login.txt`. Nothing done there reaches the live site, and no email is sent. The code is in `src/scripts/local.ts`.

To use another database instead, copy `.env.example` to `.env` here, set `MONGO_URI`, run `npm install` and `npm run dev` in this folder, then start the website with `API_TARGET=http://localhost:5000`.

On Vercel the same server runs as one function through `api/index.ts`, using the project's environment variables.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start with auto-reload (tsx watch) |
| `npm run build` / `npm start` | Compile to `dist/` and run (production) |
| `npm run seed` | Import JSON into **empty** collections (safe) |
| `npm run seed -- --force` | Wipe and re-import **all** collections. ⚠️ Destroys admin edits |
| `npm run seed -- team projects` | Limit seeding to specific collections |
| `npm run typecheck` | TypeScript check without emitting |

The seed scripts need one JSON file per collection in `src/data`. Those files were an old copy of the database and are not in this version, so use `npm run dev` in the repo root, which copies the live site's content.

## Endpoints (so far)

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server and DB status |
| GET | `/api/content` | List of content collections |
| GET | `/api/content/:slug` | Published items of a collection |
| GET | `/api/content/:slug/:id` | Single item by public `id` |
| GET | `/api/positions` | Open vacancies |
| POST | `/api/sheet` | Updates from the lab's Google Sheet; needs `SHEET_SECRET` |

Collection slugs: `team`, `previous-interns`, `projects`, `publications`, `grants`, `sponsors`, `gallery`, `performers`, `blogs`.

## Google Sheet

The lab keeps its team and project data in a Google Sheet. `sheets-extension/Code.gs` adds an "Update website" button to it, which lists the changes and asks before making any. The setup steps are at the top of that file. Updates only add and change records: nothing is deleted, empty and "NA" cells are ignored, and pictures are still uploaded in the admin panel. The code is in `src/services/sheetSync.ts`.

## Structure

```
src/
  config/env.ts        validated environment variables
  db.ts                Mongo connection
  content/registry.ts  field definitions for every content collection (single source of truth)
  models/              content (generated from the registry), Position, Application, Admin
  routes/              public routers
  middleware/          error handling
  scripts/seed.ts      JSON → Mongo importer
```

To add a field to the website content, add it to `content/registry.ts`. The model updates from that, and so will the admin form later.
