# KOL Contract Radar

Public MVP for tracking contract-address mentions across selected Telegram KOL channels.

## Scope

- Source channels:
  - https://t.me/theosjournal1
  - https://t.me/sondercalls
  - https://t.me/ihzanswhaleschool
  - https://t.me/missorplays
  - https://t.me/zincalpha
- Chain agnostic in spirit, with current regex support for:
  - EVM (`0x...`)
  - Solana (base58 contract-style strings in crypto context)
  - Tron (`T...`)
- Contract-address mentions only for v1
- Public dashboard + JSON API
- Telegram auth not required; data comes from public `/s/<channel>` pages

## Stack

- Next.js 14 app router
- Server-side Telegram scraper using `fetch` + `cheerio`
- SQLite (`better-sqlite3`) for local persistence/cache
- API routes for feed + refresh

## Run locally

```bash
npm install
npm run ingest
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run ingest` – fetch latest public channel pages and refresh the local DB
- `npm run build` – production build
- `npm run start` – run production server

## API

- `GET /api/mentions` – stats + latest mentions JSON
- `POST /api/refresh` – refreshes all channels and updates the DB
  - If `REFRESH_TOKEN` is set, send `Authorization: Bearer <token>`

Example:

```bash
curl -X POST http://localhost:3000/api/refresh \
  -H "Authorization: Bearer $REFRESH_TOKEN"
```

## Data model

- `channels`
- `messages`
- `mentions`

Stored in `data/kol-dashboard.db` locally.

## Deployment

### Fastest path: Render / Railway / any Docker host

This repo includes:

- `Dockerfile`
- `render.yaml`

Typical flow:

1. Push repo to GitHub/GitLab
2. Create new Render web service from the repo or use Blueprint with `render.yaml`
3. Set `REFRESH_TOKEN`
4. Deploy
5. Hit `POST /api/refresh` from a scheduler (Render cron, GitHub Actions, Uptime Kuma webhook, etc.)

### Important MVP caveat

This app uses SQLite on the local filesystem. That is fine for a single-node MVP, but for a production-grade public product you should move to managed Postgres/Supabase/Neon. The scraper and dashboard shape are already isolated enough to swap storage later.

## Known limitations

- Telegram public HTML exposes only a rolling window, not full history
- Solana detection uses heuristics to avoid too many false positives
- No ticker extraction yet
- No PnL/performance analytics yet
- No background scheduler wired inside the app yet

## Recommended next iteration

1. Move storage to Postgres
2. Add scheduled refreshes every 5–15 minutes
3. Add token/ticker normalization and entity merging
4. Add contract detail enrichment (DEX Screener / GeckoTerminal / chain RPC)
5. Add watchlists, channel filtering, and token detail pages
