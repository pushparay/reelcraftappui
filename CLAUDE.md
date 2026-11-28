# CLAUDE.md — reelcraftappui

Next.js 14 (pages router) + React 18 + TypeScript UI for ReelCraft. Tailwind 4, shadcn-style components on Radix,
React Query 5, axios, zod, sonner. Talks to `reelcraftappapi`.

## Layering rules

```
pages/*  ──►  components/page/*  ──►  organisms ─► molecules ─► atoms ─► ui (shadcn primitives)
                     │
                     └──► apis/<area>/adapters (React Query hooks) ──► apis/<area>/services ──► apis/apiConfig.ts
```

- **pages/** — routing only: render one `components/page/*` component and set `Page.getLayout`
  (`getAppLayout(title)` from `components/layouts/AppLayout`). No data fetching or markup here.
- **components/ui** — shadcn/Radix primitives, styling only, no app knowledge.
- **atoms → molecules → organisms** — atoms are tiny presentational pieces (PlatformIcon, StatusBadge); molecules
  combine atoms (PlatformCard, UploadDropzone, CopyBlock); organisms are feature blocks (FormatPicker, JobTimeline,
  InputStep). Only `components/page/*` and organisms may call adapters (hooks).
- **apis/<area>/services** — plain async functions that call `get/post/put/del` from `apis/apiConfig.ts` and return
  `response_data`. No React here. URLs live in `apis/url.ts`.
- **apis/<area>/adapters** — React Query hooks wrapping services (`usePlatforms`, `useJob`, `useCreateJob`, ...).
  Polling / retries / cache invalidation belong here.
- **apis/apiConfig.ts** — the only axios instance. Adds `X-Client-Id` (from `lib/utils/clientId.ts`), maps errors to
  `ApiError` (`status`, `code` = API `meta.error_code`, `isNetwork`, `isRetryable`). Uploads to pre-signed URLs use
  `uploadToSignedUrl` (no client id header, no base URL).
- **environment/config.ts** — per `FE_ENV` (local/staging/production) settings; `NEXT_PUBLIC_API_URL` overrides.
- **lib/** — `types/apiTypes.ts` mirrors API DTOs; `constants/` (stages, platforms, fit modes, tones, error copy);
  `hooks/`; `utils/`.
- **Design** follows Template.net's AI tool pages and stays minimal: dark by default (`#1A1A1A`, Inter, primary
  `#1E0DFF`, lime badges), left sidebar (`layouts/AppLayout`), hero + prompt box (`organisms/PromptBox`: Add
  Product/Image/Video tiles, hook text, toolbar with Format ▾, Blur|Crop|Pad, Tone ▾, Hook, Generate) and the format
  gallery (`organisms/FormatGallery`). Don't add marketing sections; colours come from the tokens in
  `styles/globals.css`.
- **e2e/** — Playwright specs against a running stack (`E2E_BASE_URL`); keep them passing when changing flows.

## Conventions

- Show user-facing errors with `friendlyError(code, fallback)` from `lib/constants/errors.ts`; toasts via `sonner`.
- Every data view handles loading (Skeleton), empty (EmptyState), error (ErrorState with retry) and offline.
- Accessible: labels on inputs, `role="radio"` groups for pickers, `aria-live` for progress, keyboard reachable.
- Mobile first; check 390px width.
- Conventional commits (commitlint + husky). Prettier (single quotes, width 100) + ESLint (next/core-web-vitals).

## Commands

```bash
npm install
npm run dev          # http://localhost:3000 (API on http://localhost:8000)
npm test             # vitest
npm run lint && npm run typecheck && npm run format:check
npm run build        # never while `npm run dev` is running: both use .next and the dev server breaks
```
