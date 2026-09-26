---
kind: build_system
name: Next.js App Router Build & Vercel Deployment
category: build_system
scope:
    - '**'
source_files:
    - package.json
    - next.config.mjs
    - vercel.json
    - eslint.config.mjs
    - tsconfig.json
    - postcss.config.js
    - .npmrc
---

## Build System Overview

This project is a **Next.js 16.1.0** application (App Router) built and deployed exclusively via npm scripts and the Vercel platform. There are no Makefiles, Dockerfiles, or custom CI pipelines — the build pipeline is minimal and relies on Next.js's built-in tooling.

## Build Scripts and Toolchain

- **Entry point**: `package.json` defines four scripts:
  - `npm run dev` → `next dev` (development server)
  - `npm run build` → `next build` (production build to `.next/`)
  - `npm run start` → `next start` (serve production build)
  - `npm run lint` → `eslint`
- **TypeScript**: `tsconfig.json` uses `target: ES2017`, `strict: true`, `noEmit: true` (Next.js handles emission), `moduleResolution: bundler`, and enables `allowJs` so `.js` and `.jsx` files coexist with TypeScript under `src/` and `app/`. Path alias `@/*` maps to the repo root.
- **Linting**: `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, with explicit ignores for `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- **CSS pipeline**: PostCSS config (`postcss.config.js`) is empty; CSS is processed by Next.js's default Tailwind/PostCSS integration without custom plugins.

## Configuration Files

- **`next.config.mjs`**: Enables React Strict Mode, exposes Supabase URL and anon key as `NEXT_PUBLIC_*` environment variables to the browser, and whitelists `localhost` in `images.remotePatterns`.
- **`vercel.json`**: Declares `.next` as the output directory (Next.js default), sets GitHub integration to silent mode, and forces legacy peer dependency resolution via `NPM_CONFIG_LEGACY_PEER_DEPS=true` during builds.
- **`.npmrc`**: Present at the repo root (used alongside `package-lock.json` for deterministic installs).

## Dependency Management

- **Lockfile**: `package-lock.json` pins all transitive dependencies.
- **React version pinning**: `resolutions` forces both `react` and `react-dom` to `19.2.3` to satisfy Next.js 16 requirements.
- **Optional dependency**: `flutterwave-react-v3` is listed under `optionalDependencies`, indicating payment provider support is conditional.
- **No vendoring or monorepo tooling**: Dependencies are managed purely through npm + lockfile.

## Environment Variables

Environment variables are consumed in two ways:
- Client-side via `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` exposed through `next.config.mjs`.
- Server-side via plain `process.env.*` (e.g., email credentials used by `src/api/emailClient.js` and related services).

Vercel-specific env injection is also declared in `vercel.json` (`NPM_CONFIG_LEGACY_PEER_DEPS`).

## Deployment Target

The project is designed for **Vercel deployment**:
- `vercel.json` explicitly targets Vercel conventions.
- No Dockerfile, no `Dockerfile`, no `Makefile`, no GitHub Actions workflows, no Jenkins/GitLab CI configs exist in the repository.
- The `.github/copilot-instructions.md` file exists but contains AI assistant guidance, not CI.
- Build artifacts are the standard Next.js `.next/` directory produced by `next build`.

## Conventions Observed

- All pages live under `app/` using the Next.js App Router convention (`layout.tsx` + `page.jsx|tsx` per route).
- API routes live under `app/api/.../route.ts` following Next.js Route Handlers.
- Shared UI components are under `src/components/`, page-level components under `src/pages_components/`, styles under `src/styles/`, and utilities under `src/utils/`.
- Database schema migrations are kept as SQL files under `src/api/*.sql` rather than being executed by a migration runner.
- There is no formal release/versioning strategy beyond the `version: "0.1.0"` field in `package.json`; releases appear to be driven by Git pushes to Vercel.