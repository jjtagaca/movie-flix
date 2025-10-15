## Quick context

This repo is a small React + Vite frontend paired with a simple Express backend that reads from a Microsoft SQL Server database.

- Frontend (React + Vite) lives at the repo root (package.json, `vite.config.js`, `src/`).
- Backend server implementation is `server.js` at the repo root (Express + `mssql`).
- There is also a `movieflix-api/` folder with a package.json that lists backend deps (express, mssql, cors, dotenv).

## High-level architecture (what matters)

- Frontend (client): React functional components in `src/` (notably `src/MovieFlix.jsx` and `src/App.jsx`). Uses Tailwind CSS and `lucide-react` icons. The client fetches movie data from an HTTP API.
- Backend (server.js): Express routes expose these endpoints: `GET /api/movies`, `GET /api/movies/search?q=`, `GET /api/movies/:id`. The server uses `mssql` to query a `Movies` table.
- Data flow: UI -> fetch to API (API_BASE_URL in `src/MovieFlix.jsx` set to `http://localhost:5000/api`) -> server executes parameterized SQL queries -> returns JSON arrays/objects consumed by components.

## Important files to reference

- `server.js` — Express API implementation and DB config (dotenv, mssql). See SQL queries and parameterized `.input()` usage.
- `movieflix-api/package.json` — lists runtime deps used by the backend (install here before running backend).
- `package.json` (root) — frontend scripts: `dev`, `build`, `preview`, and `lint`.
- `src/MovieFlix.jsx`, `src/App.jsx` — primary UI; note commented TMDB API integration + demo data fallbacks.
- `vite.config.js`, `tailwind.config.js`, `postcss.config.js` — build tooling and CSS pipeline.

## Project-specific conventions & gotchas (be explicit)

- The client expects a local backend at http://localhost:5000/api — this base URL is hard-coded in `src/MovieFlix.jsx` as `API_BASE_URL`.
- `src/App.jsx` and `src/MovieFlix.jsx` include an in-repo demo-data pattern: TMDB API keys/constants are present but commented. When API key is not set, components fall back to demo arrays (search logic is duplicated between the two files; pick one file to change to avoid divergence).
- SQL usage: server routes use parameterized inputs (example in `server.js`): `.input('search', sql.NVarChar, `%${q}%`)` — follow this pattern for new DB queries to avoid injection.
- Expected `Movies` table columns (inferred from UI): `id, title, overview, poster_path, backdrop_path, vote_average, release_date, genre`.

### Notable mismatch discovered (must be handled by an agent)

- Root `package.json` sets "type": "module" (ESM), but `server.js` uses CommonJS `require(...)`. Running `node server.js` may fail because Node will treat `.js` as ESM. Also the backend dependencies are declared in `movieflix-api/package.json`, not the root.

Recommended developer options (pick one):

1) Quick local run (non-invasive):
   - Rename the server file to CommonJS explicit extension and run it from Powershell:

```powershell
Rename-Item server.js server.cjs
npm --prefix movieflix-api install
node .\server.cjs
```

2) Alternative: change the root package.json `type` to `commonjs` or move/duplicate server files into `movieflix-api/` and add a start script. Document the change in your PR.

Always install both sets of dependencies when working locally:

```powershell
npm install         # installs frontend deps (root)
npm --prefix movieflix-api install   # installs backend deps declared in movieflix-api/
```

## Typical dev workflows (what a coding agent should do)

- Start frontend: `npm run dev` (from repo root). Vite will serve the client (default port: 5173).
- Start backend: follow the note above (rename to `.cjs` or adjust package.json) and run Node; backend expects these env vars: DB_SERVER, DB_DATABASE, DB_USER, DB_PASSWORD, and optional PORT (defaults to 5000 in `server.js`).
- Linting: `npm run lint` (root). There are ESLint configs/plugins declared in devDependencies.
- Build for production: `npm run build` (root), preview with `npm run preview`.

## What to change and how to make safe edits

- Small UI work: edit components in `src/`. Prefer local, single-file changes to keep diffs small (many UI components are co-located in `MovieFlix.jsx`).
- API changes: edit `server.js` (or add new files under `movieflix-api/` and wire them in). Preserve parameterized `.input()` usage and the `Movies` table shape.
- When introducing structural changes (move server to movieflix-api, rename files, change package.json type), include a short README note and give exact commands for running both server and client.

## Examples to copy/paste (use these exact patterns)

- Fetching all movies (client): GET `${API_BASE_URL}/movies` — used in `src/MovieFlix.jsx` (fetchMovies).
- Search route (server): `GET /api/movies/search?q=...` — server uses `.input('search', sql.NVarChar, `%${q}%`)` to parameterize like-for-like searches.

## PR & AI agent rules (practical constraints)

- Avoid large, repo-wide automated refactors without human approval (especially changes that alter package.json `type` or move server files). Note the ESM/CommonJS mismatch and propose options in PRs.
- When adding runtime instructions to README or scripts, add cross-platform commands for Windows PowerShell as examples.
- If you add or modify the server, include a small smoke-check: a curl/fetch example that returns a few movie objects, e.g., `GET http://localhost:5000/api/movies`.

---
If any of these runtime assumptions are wrong (you run the project and see different ports/scripts), tell me what you observed and I will update this guidance. Ready to iterate on any missing detail.
