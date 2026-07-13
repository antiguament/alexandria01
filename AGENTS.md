# BiblioTube — AGENTS.md

## Stack

- **Framework**: Next.js 16.2.10 (App Router), React 19, TypeScript strict
- **Database**: Prisma 6.19.3 + SQLite (`prisma-client-js` generator, no driver adapters)
- **Auth**: NextAuth v5 beta (Auth.js) with Google provider + PrismaAdapter
- **Styling**: Tailwind CSS v4, mode `dark` (forced via `<html lang="es" className="dark">`)
- **Animations**: Framer Motion
- **Package manager**: npm

## Commands

| Command | What |
|---|---|
| `npm run dev` | Dev server on `localhost:3000` |
| `npx next build --webpack` | **Build** (must use `--webpack` on Windows — Turbopack native bindings unavailable) |
| `npm run lint` | ESLint (Next.js core-web-vitals + TS config) |
| `npx prisma db seed` | Seed DB via `tsx prisma/seed.ts` |
| `npx prisma migrate dev --name <name>` | Create + apply migration |
| `npx prisma studio` | DB GUI |

No test suite exists yet. No typecheck script.

## Database

SQLite file at `prisma/dev.db`. Models: `Categoria`, `Ruta` ↔ `RutaCategoria` (M:M), `Modulo`, `Video`, plus NextAuth tables (`Account`, `Session`, `User`, `VerificationToken`). `Video.youtubeId` is `@unique`.

## Env (`.env.local`)

Required vars: `DATABASE_URL`, `YOUTUBE_API_KEY`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_URL`.

## Project structure

```
src/
├── app/
│   ├── page.tsx                          # Dashboard (gallery + search + category filter)
│   ├── ruta/[slug]/page.tsx              # Route detail with expandable module list
│   ├── video/[id]/page.tsx               # Player + resumen + notas + sidebar playlist
│   ├── admin/page.tsx                    # Admin panel (YouTube search, CRUD stubs)
│   ├── auth/signin/page.tsx              # Google OAuth sign-in
│   └── api/                              # 8 API route files
├── components/
│   ├── gallery/   (VideoCard, CategorySection, FilterBar)
│   ├── player/    (YouTubePlayer)
│   ├── admin/     (VideoSearch — searches YouTube via API)
│   ├── layout/    (Header)
│   └── ui/        (Badge)
├── lib/
│   ├── prisma.ts                         # Singleton PrismaClient
│   ├── auth.ts                           # NextAuth config (Google only)
│   └── youtube.ts                        # searchVideos() + getVideoDetails()
└── middleware.ts                         # Protects /admin/* via NextAuth
```

## API routes

| Method | Route | Notes |
|---|---|---|
| GET | `/api/rutas` | All routes with categories, modules, videos |
| GET | `/api/rutas/[slug]` | Single route by slug |
| GET | `/api/videos/[id]` | Video with full module/ruta tree |
| GET | `/api/admin/search-youtube?q=` | Proxies YouTube Data API search |

CRUD admin routes (POST/PUT/DELETE) at `/api/admin/rutas`, `/api/admin/modulos`, `/api/admin/videos`.

## Key conventions

- Imports use `@/` alias → `./src/`
- Prisma calls use the singleton from `@/lib/prisma`
- All components are `"use client"` except `layout.tsx` and `Header.tsx`
- Videos use real YouTube IDs; `thumbnailUrl` follows `https://i.ytimg.com/vi/{id}/hqdefault.jpg`
- `resumen` (summary) and `notasTecnicas` (technical notes) are the original content key for AdSense
- Badge variants map: `principiante` → success, `intermedio` → warning, `avanzado` → info
- DB schema and seed are in Spanish (matching the platform's target language)

## Gotchas

- **Middleware deprecated**: Next.js 16 warns that `middleware.ts` convention is deprecated; use `proxy` instead when upgrading.
- **No Turbopack on Windows**: Build/run with `--webpack` flag.
- **Prisma 6 pinned**: Deliberately kept at v6 to avoid the driver adapter requirement in Prisma 7.
- **`next build --webpack` fails occasionally on first run** on Windows if `@next/swc-win32-x64-msvc` or `lightningcss-win32-x64-msvc` native binaries are missing. Run `npm install @next/swc-win32-x64-msvc` and `npm install @tailwindcss/oxide-win32-x64-msvc` to fix.
