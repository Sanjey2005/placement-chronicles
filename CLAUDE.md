# Placement Chronicles

PSG Tech placement-experience site: students share interview experiences, admins approve them, and a RAG chatbot answers questions over the approved ones. Next.js 16 App Router, React 19, Tailwind 4, shadcn/radix UI, deployed on Vercel. A push to `master` deploys to production.

## Commands

- `npm run dev`: dev server
- `npm run build`: runs `scripts/fetch-model.mjs` (downloads the embedding model into `.model-cache/`), then `next build`. `npx next build` skips the download.
- `npm run lint`: ESLint
- `npx tsc --noEmit`: type check
- `node --test scripts/*.test.mjs`: unit tests (plain `node:test`, importing `lib/*.ts` directly)
- `python3 scripts/check-contrast.py`: checks that the colour tokens in `app/globals.css` pass WCAG AA

`.npmrc` sets `ignore-scripts`, `min-release-age=7` and `save-exact`. Install with `npm ci`.

## Layout

- `app/`: pages (`/`, `/about`, `/chat`, `/login`, `/share-experience`, `/admin`, `/admin/analytics`), `robots.ts`, `sitemap.ts`
- `app/api/`: route handlers (chat, experiences, ingest, feedback, page views `pv`, auth login, `admin/*`)
- `actions/`: server actions (auth, experience)
- `components/`: UI. `ui/` is shadcn, `experience-form/` is the share wizard, `company/` is the company page, `admin/` is the admin and analytics UI
- `lib/`: logic (chat/retrieval/chunks/vector for RAG, moderation, session, rate limits, analytics/traffic, guide)
- `models/`: mongoose models
- `scripts/`: `fetch-model.mjs` (build step), `*.test.mjs`, and maintenance scripts that connect to the live DB (`backfill-chunks.ts`, `audit-guide.mjs`). Don't run those without asking.
- `mongodb-vector-index.json`: Atlas Vector Search index definition

## Conventions

- MongoDB through mongoose. `lib/db.ts` caches the connection.
- Chat uses Groq (`groq-sdk`, models set in `lib/ai-models.ts`). Embeddings run in-process with `@huggingface/transformers` (`Xenova/all-MiniLM-L6-v2`, 384-d, `lib/vector.ts`), loaded from `.model-cache/` when the build fetched it.
- Rate limits use Upstash: `lib/ratelimit.ts` (API, Groq, login, submit) and `lib/redis.ts` (chat).
- Auth uses a signed session cookie (`lib/session.ts`, HMAC with `SESSION_SECRET`), checked in `middleware.ts` and `lib/auth-check.ts`.
- `next.config.ts` sets the CSP and security headers.
- Submissions go through Groq moderation (`lib/moderation.ts`), and user input through `lib/sanitize.ts`.

## Env vars (names only)

`MONGODB_URI`, `GROQ_API_KEY`, `SESSION_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `EMAIL_USER`, `EMAIL_APP_PASSWORD` (backup email, `lib/backup.ts`), `NEXT_PUBLIC_BASE_URL`, `ANALYTICS_DEV`. Vercel sets `VERCEL` and `VERCEL_URL`. The build sets `MODEL_FETCHED_AT_BUILD`.
