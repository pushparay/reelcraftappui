# ReelCraft UI (`reelcraftappui`)

Web app for ReelCraft, the AI social content generator: upload an image or video (or paste a product URL), pick a
platform and format, and get a platform-ready post with an AI-written hook, caption and hashtags.
Backend: [`reelcraftappapi`](../reelcraftappapi).

## What it does

The UI copies the look and structure of Template.net's AI tool pages (e.g. the AI Social Media Generator), kept to
the essentials for this one feature:

- **Shell** — dark by default (Dark/Light toggle), Inter, left sidebar: Post Generator · Formats · My Projects.
- **Hero + prompt box** — "Free AI Social Media Post Generator". Like Template.net's box: **Add Product** (product or
  image URL), **Add Image**, **Add Video** tiles on the left; a text panel for optional text on the post (when the
  server's `AI_COPY_ENABLED` flag is on, AI writes the hook if it's empty and a **Tone ▾** picker appears); a toolbar with **Format ▾** (grouped by platform; formats that don't fit the input are disabled with
  the reason), **Blur | Crop | Pad**, **Tone ▾**, **Hook** on/off and a blue **Generate ✦**. Drag and drop works on the
  whole box; uploads go straight to storage with a progress bar.
- **Create from a Social Media Format** — filter chips and a card per format with its real aspect ratio and a lime
  badge; a click preselects that format.
- **Job page (`/jobs/[id]`)** — live timeline (queued → downloading → analysing → rendering → uploading → done),
  preview in the exact aspect ratio, copy caption/hashtags, Download, Regenerate caption, Make another format,
  Delete; on failure a friendly message and Retry.
- **My Projects (`/history`)** — this browser's jobs with thumbnails and live progress.

## Architecture

```mermaid
flowchart LR
  Browser --> Next[Next.js pages router]
  Next -->|axios + X-Client-Id| API[Django API]
  Browser -->|PUT/GET pre-signed URLs| S3[(S3)]
  API --> PG[(Postgres)]
  API --> Redis[(Redis)] --> Worker[Celery worker] --> Tools[ffmpeg / Pillow / AI] --> S3
```

Layering ([CLAUDE.md](CLAUDE.md)): `pages` → `components/page` → organisms → molecules → atoms → `ui`
(shadcn/Radix); data through `apis/<area>/adapters` (React Query hooks) → `apis/<area>/services` →
`apis/apiConfig.ts` (`request<T>`, `ApiError`).

## Tech choices

| Choice                                                             | Why                                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Next.js 14 pages router                                            | Simple static pages + client data fetching; `getLayout` per page               |
| React Query 5                                                      | Polling with stop conditions, retries with backoff, cache shared between pages |
| Polling (1.5 s, stops when done / tab hidden, backs off on errors) | Good enough at this scale; SSE is the planned upgrade                          |
| Anonymous `X-Client-Id` in localStorage                            | No sign-up for reviewers; the API scopes everything by it                      |
| Tailwind 4 + Radix/shadcn                                          | Accessible primitives, consistent design, light/dark                           |
| zod                                                                | URL validation before calling the API                                          |

## Local setup

```bash
nvm use            # Node 20
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000 — start the API first (http://localhost:8000)
```

## Environment variables

| Variable                      | Purpose                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| `FE_ENV`                      | `local` / `staging` / `production`; picks the block in `src/environment/config.ts`   |
| `NEXT_PUBLIC_API_URL`         | Overrides the API base URL (e.g. `https://api.example.com/api/v1`)                   |
| `NEXT_PUBLIC_STORAGE_ORIGINS` | Space-separated origins allowed by the CSP for uploads/media (your S3 bucket or CDN) |

## Tests and checks

```bash
npm test               # vitest: format picker, job polling hook, utils
npm run lint && npm run typecheck && npm run format:check
npm run build
E2E_BASE_URL=http://localhost:3000 npm run test:e2e    # Playwright against a running stack
```

The Playwright suite ([e2e/](e2e/)) covers image → Instagram (with copy and delete), video → TikTok with live
progress, rejection of a fake image, the format gallery and My Projects on mobile. Run it against the dev servers or
the production compose stack (`E2E_BASE_URL=https://app.localhost`). It uses the installed Chrome locally; in CI
run `npx playwright install chromium` and set `PW_CHANNEL=`.

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs lint, typecheck, prettier, vitest, the production
build and the Docker image build on every push.

Husky runs lint + typecheck + prettier on commit and commitlint (conventional commits) on the message.

## Deployment

**Single VM (whole product):** see the API README — its `docker-compose.yml` builds this UI and serves it
behind Caddy with HTTPS.

**Render:** created by the API repo's `render.yaml` Blueprint as a Docker web service. Set
`NEXT_PUBLIC_API_URL` to the API URL + `/api/v1` and redeploy, because it is baked in at build time (Render passes
environment variables to the Docker build as build args). See the API README → Deploy to Render.

**Vercel**

1. Import the repo; framework preset _Next.js_.
2. Environment variables: `FE_ENV=production`, `NEXT_PUBLIC_API_URL=https://<your-api-domain>/api/v1`,
   `NEXT_PUBLIC_STORAGE_ORIGINS=https://<bucket>.s3.<region>.amazonaws.com`.
3. On the API set `CORS_ALLOWED_ORIGINS=https://<your-vercel-domain>`, and allow that origin in the S3 bucket CORS
   rules for `PUT` and `GET` (header `Content-Type`).

**Docker**

```bash
docker build -t reelcraftappui \
  --build-arg FE_ENV=production \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com/api/v1 .
docker run -p 3000:3000 reelcraftappui
```

## Assumptions and limitations

- No login: work is tied to this browser's client id; clearing site data starts a fresh history.
- Download links are signed and expire after 10 minutes; reloading the job page issues new ones.
- See [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) and the API's
  [implementation notes](../reelcraftappapi/docs/IMPLEMENTATION_NOTES.md).
