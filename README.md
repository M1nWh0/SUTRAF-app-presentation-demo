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

No environment variables are required to run or deploy SUTRAF. If you want to swap the map tile/style provider, copy `.env.example` to `.env` (or configure in Vercel Project Settings):

- `VITE_MAP_STYLE_URL` — Custom MapLibre style JSON URL.
- `VITE_MAP_TILE_URL` — Custom XYZ raster tile URL template (defaults to OpenStreetMap standard tiles with required attribution).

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

- **Local-only persistence:** Admin edits, driver trip progress, and passenger waiting intents persist in browser `localStorage` (`sutraf.dataset.v1`). They synchronize across tabs in the same browser profile, **not** across separate devices or users.
- **Simulated telemetry:** Vehicle coordinates and stop ETAs are interpolated client-side from mock route geometry; there is no real GPS tracking, WebSocket server, or backend database.
- **Urban Card QR Scanner:** Requests camera access only on explicit user action for demonstration preview; QR decoding, card formats, and fare logic are intentionally not implemented.
- **Map Tiles:** Public OpenStreetMap tile servers are best-effort and subject to OSM usage policies; configure a dedicated provider via `VITE_MAP_STYLE_URL` / `VITE_MAP_TILE_URL` for heavy presentation traffic.

## Project Documentation

See `SUTRAF-Replanned-Documentation/` for the product specification (`01`), implementation plan (`02`), progress tracker (`03`), and learning guide (`04`).
