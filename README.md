# BT Organization

Website of BT Organization, organiser of youth basketball tournaments in Sarajevo (btorganization.com). The current tournament is played 21 - 24 January 2027. Facts live in `src/lib/facts.ts`, search metadata in `src/lib/seo.ts`, the game schedule in `src/lib/tournament/fixtures.json` and final scores in `src/lib/tournament/results.ts`.

## Stack

- Next.js 16 App Router · React 19 · TypeScript (strict)
- Tailwind CSS v4 with custom design tokens
- next-intl (default `en` at `/`, `bs` at `/bs`, `tr` at `/tr`, with localized pathnames)
- CSS transitions, native scrolling and reduced-motion support
- Zod for API validation
- **Prisma 6 + Supabase Postgres** for persistence
- **Resend** for transactional email (registration)
- Embla Carousel for venue and hotel galleries
- `/admin` dashboard protected with HTTP Basic auth

## Routes

Canonical English paths (Bosnian mirror in parentheses):

- `/` - Homepage (`/bs`)
- `/tournament` - Tournament details (`/bs/turnir`)
- `/schedule` - All games by category, day and club (`/bs/raspored`)
- `/venues` - Five venues with map (`/bs/dvorane`)
- `/teams` - Confirmed teams board (`/bs/ekipe`)
- `/family` - Family package (`/bs/family`)
- `/sponsors` - Sponsorship tiers (`/bs/sponzori`)
- `/stay` - Hotels and the team package (`/bs/smjestaj`)
- `/live` - Games on court now and next (`/bs/uzivo`)
- `/results` - Group standings and placement games (`/bs/rezultati`)
- `/gallery` - Photos and videos by tournament (`/bs/galerija`)
- `/blog` - Guides in all three languages (`/bs/blog`); texts are in `src/content/posts`
- `/register` - Application status and organiser contacts (`/bs/prijava`)
- `/contact` - WhatsApp, phone, email and social links (`/bs/kontakt`)

Public enquiries go directly to the organiser. The admin dashboard and the existing registration API remain available.

## For search engines and AI agents

- `/sitemap.xml`, `/robots.txt` (with Content Signals), `/llms.txt`, `/llms-full.txt`
- Any page with `Accept: text/markdown`, or its address with `.md` (`/index.md` for the home page), is returned as Markdown (`src/proxy.ts`, `src/app/api/markdown`)
- Questions and answers at the end of each page, in FAQPage markup, `/llms-full.txt` and the search: `src/content/faq.ts`
- RSS of the guides: `/rss.xml`, `/bs/rss.xml`, `/tr/rss.xml` (`src/lib/feed.ts`)
- After changing page texts raise `PAGES_UPDATED` in `src/lib/facts.ts`; the sitemap shows it
- Read-only API under `/api/v1` (`/openapi.json`), MCP server at `/mcp`, site search at `/.well-known/search?q=`
- Discovery: `/.well-known/api-catalog`, `/.well-known/ai-catalog.json`, `/.well-known/agent-skills/index.json`, `/mcp/server-card` (also `/.well-known/mcp/server-card.json`)
- Data for all of them comes from `src/lib/agents/data.ts`; WebMCP tools are in `src/components/web-mcp.tsx`

## Local development

```bash
npm install
cp .env.example .env.local
# fill DATABASE_URL, DIRECT_URL, ADMIN_USERNAME, ADMIN_PASSWORD, RESEND_API_KEY
npm run db:push        # create tables in your Supabase database
npm run dev
```

Open http://localhost:3000. Admin lives at http://localhost:3000/admin.

## Database (Supabase + Prisma)

1. Create a project on [supabase.com](https://supabase.com).
2. Project Settings → Database → copy the **pooled** connection string (port 6543) into `DATABASE_URL` and the **direct** connection string (port 5432) into `DIRECT_URL`.
3. Run `npm run db:push` (development) or `npm run db:migrate` (production-style migrations).
4. `npm run db:studio` opens Prisma Studio at http://localhost:5555.

Tables managed by Prisma:

- `Registration` - club registrations
- `FamilyBooking` - family package requests
- `PressAccreditation` - media applications

When `DATABASE_URL` is unset, the API routes still validate and return ok - they just don't persist. The admin dashboard falls back to sample rows so the UI is browsable on a fresh checkout.

## Admin dashboard

`/admin` is protected with HTTP Basic auth. Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in your env. The route is excluded from the next-intl proxy and from search-engine indexing (`robots: { index: false }`).

Pages:

- `/admin` - social design shortcuts, application counts and recent activity
- `/admin/instagram` - Social studio for posts (1080 × 1350), stories (1080 × 1920) and square images (1080 × 1080)
- `/admin/registrations` - full club registration list
- `/admin/family` - family package booking requests
- `/admin/press` - press accreditation applications

### Social studio

Choose a design from the dashboard or open **Templates** in the editor. **Content** controls the post language, text and tournament details. Known fixtures and group standings come from the tournament schedule and results. Sample scores, players and winners appear only in template previews. Editing a post leaves the public website unchanged.

Use **Design** to change layout, colours, typography and branding. **Save my style** saves these visual preferences, excluding the layout, in this browser. Use **Apply my style** on another design to reuse them. Use **Photos** to choose a tournament image or upload your own. Download the PNG and copy the editable caption. Browsers with file sharing support also offer **Share** after export.

Uploaded photos are resized to a maximum side of 2560 px. PNGs retain transparency. With `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server only), photos go into the private Supabase Storage bucket `tournament-photos`, created on the first upload. Without storage, added photos are available until the page is closed or refreshed.

## Build

```bash
npm run build
npm run start
```

## Localization

Strings live in `messages/en.json`, `messages/bs.json` and `messages/tr.json`. See `messages/README.md` for conventions. Add a new key to all three files in the same change. The language switcher in the navbar persists the user's choice in a `NEXT_LOCALE` cookie.

## Assets

- `/public/hero-v2.mp4` and `/public/hero-mobile-v2.mp4` - desktop and mobile hero loops.
- `/public/hero-poster.webp` and `/public/hero-poster-mobile.webp` - first-frame posters.
- `/public/brand/*.webp` - transparent tournament and organizer logos.
- `/src/app/icon.png` - favicon (Next 16 metadata convention).
- `/src/app/apple-icon.png` - apple touch icon.

Run `npm run images:optimize` after adding or replacing a source image in `public/`. The script reads original JPEG, PNG and standalone WebP files. It writes WebP copies, smaller sizes in `public/responsive/`, inline previews in `src/lib/image-previews.json` and cache versions in `src/lib/image-variants.json`. Keep these outputs together. The image loader selects a prepared file at request time. The PNG app icons and JPEG social previews remain available for clients that need them.

## Environment

- `RESEND_API_KEY` - used by the registration API to send mail. When unset, the API route accepts submissions and returns ok with `sent: false` (no mail leaves the box).
- `NEXT_PUBLIC_SITE_URL` - overrides the canonical site URL in metadata.

- `KV_REST_API_URL`, `KV_REST_API_TOKEN` - Upstash Redis for rate limiting (`UPSTASH_REDIS_REST_URL` / `_TOKEN` also work). When unset, each server instance counts in its own memory.

## Rate limiting

Rules live in `src/lib/rate-limit.ts` and are applied in `src/proxy.ts`, per IP address. Over the limit the answer is `429` with `Retry-After`.

- `POST /api/*` - 5 submissions per 10 minutes, all forms together
- `/admin` - 10 wrong passwords per 15 minutes

Pages are not limited: a whole sports hall can share one IP address.

## Deploy to Vercel

The repo ships a `vercel.json` and is configured for the Vercel Next.js framework preset.

1. Import the repo on Vercel.
2. Add the env vars from `.env.example` in Project Settings → Environment Variables (`DATABASE_URL`, `DIRECT_URL`, `RESEND_API_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`).
3. The `build` script runs `prisma generate` automatically. Run `npm run db:deploy` once against the production database to apply migrations.
4. Promote the preview to production.

## Notes

- Routes use `next-intl` pathnames so URL slugs are localized per language.
- The hero video is served from `/public` to avoid hotlinking.
- All user-facing copy lives in `messages/*.json`; do not hardcode strings in components.
