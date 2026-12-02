# SUTRAF — Mobile Transport App

Mobile-first Algerian public transport demonstration application built with SvelteKit, Svelte 5, JavaScript, Tailwind CSS, shadcn-svelte, Mode Watcher, and MapLibre GL JS.

> **Disclaimer:** This is a learning and portfolio demonstration project. All routes, stops, schedules, vehicles, drivers, positions, and arrival estimates are curated local mock data stored in browser `localStorage`. It is not a production transport service.

## Live Demo URL

- **Vercel URL:** _Pending user deployment to Vercel_

## Environment Requirements

- **Node.js:** `v22.17.0` (Node 22+)
- **pnpm:** `10.23.0` (pnpm 10+)

## Local Setup & Commands

1. Install dependencies cleanly from the lockfile:

```bash
pnpm install --frozen-lockfile
```

2. Run the local development server:

```bash
pnpm dev
```

3. Run checks, linting, unit tests, and production build:

```bash
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm preview
```

## Demo Access Credentials

These fixed frontend credentials separate the three demonstration workspaces (they are not real authentication or security):

| Role      | Username    | Password      | Path         |
| --------- | ----------- | ------------- | ------------ |
| Passenger | `passenger` | `sutraf-demo` | `/passenger` |
| Driver    | `driver`    | `sutraf-demo` | `/driver`    |
| Admin     | `admin`     | `sutraf-demo` | `/admin`     |

## Optional Environment Variables

No environment variables are required to run or deploy SUTRAF. If you want to customize the map tiles or OSRM routing endpoint, copy `.env.example` to `.env` (or configure in Vercel Project Settings):

- `VITE_MAP_STYLE_URL` — Custom MapLibre style JSON URL.
- `VITE_MAP_TILE_URL` — Custom XYZ raster tile URL template (defaults to OpenStreetMap standard tiles with required attribution).
- `VITE_OSRM_BASE_URL` — OSRM HTTP routing server base URL used by the Admin route editor (defaults to `https://router.project-osrm.org`). When unreachable, route editing automatically degrades to schematic point-to-point geometry with a warning banner.

## Deploying to Vercel

SUTRAF uses `@sveltejs/adapter-vercel` (configured in `vite.config.js`) and prerenders all routes (`src/routes/+layout.js`), so direct navigation and browser refresh on nested routes (`/passenger/urban`, `/passenger/intercity`, `/driver`, `/admin/routes`, etc.) resolve without 404 errors.

1. Push this repository to GitHub (when you are ready).
2. In the [Vercel Dashboard](https://vercel.com/), click **Add New → Project** and import the repository.
3. Keep the framework preset as **SvelteKit** (Vercel automatically detects `pnpm install` and `pnpm build` / `@sveltejs/adapter-vercel`).
4. Add optional `VITE_MAP_STYLE_URL` or `VITE_MAP_TILE_URL` if desired.
5. Click **Deploy** and verify direct refresh on `/passenger/urban`, `/passenger/intercity`, `/driver`, and `/admin/routes`.

Or via Vercel CLI:

```bash
pnpm dlx vercel --prod
```

## Known Limitations

- **Local-only persistence:** Admin edits, driver simulation transitions (`startedAt`, `elapsedBeforeCurrentRunMs`, `speedKmh`), and passenger waiting intents persist in browser `localStorage` (`sutraf.dataset.v1`). Legacy `v1` datasets migrate automatically to the 69-wilaya dataset, synchronizing across tabs in the same browser profile, **not** across separate devices or users.
- **Simulated time-based telemetry:** Vehicle coordinates, headings, and stop ETAs are calculated client-side along full route polylines (precomputed OSRM road routes for priority corridors or schematic/shaping-point routes) from elapsed simulation time and expected `speedKmh`. There is no real GPS tracking, WebSocket server, or backend database.
- **OSRM demo server usage:** Selected urban and intercity demo routes use precomputed OSRM road geometries bundled in the seed dataset so Passenger, Driver, and Admin maps work offline/without runtime OSRM rate limits. Live OSRM requests happen only when an Admin clicks **Generate road route** and automatically degrade to schematic fallback on failure.
- **Urban Card QR Scanner:** Requests camera access only on explicit user action for demonstration preview; QR decoding, card formats, and fare logic are intentionally not implemented.
- **Map Tiles:** Public OpenStreetMap tile servers are best-effort and subject to OSM usage policies; configure a dedicated provider via `VITE_MAP_STYLE_URL` / `VITE_MAP_TILE_URL` for heavy presentation traffic.

## Project Documentation

See `SUTRAF-Replanned-Documentation/` for the product specification (`01`), implementation plan (`02`), progress tracker (`03`), and learning guide (`04`).
