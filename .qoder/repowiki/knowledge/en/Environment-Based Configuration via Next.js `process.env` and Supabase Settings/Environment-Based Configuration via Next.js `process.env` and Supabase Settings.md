---
kind: configuration_system
name: Environment-Based Configuration via Next.js `process.env` and Supabase Settings
category: configuration_system
scope:
    - '**'
source_files:
    - .env
    - next.config.mjs
    - src/supabaseClient.js
    - app/api/send-email/route.ts
    - vercel.json
    - middleware.ts
---

## Overview

The Rhema E.S. School Management System uses a minimal, environment-variable-driven configuration system built on top of Next.js's native `process.env` mechanism. There is no centralized config file, schema validator, or feature-flag framework; instead, runtime values are loaded directly from the process environment at startup and request time.

## Where configuration lives

- **`.env`** (root) — the single source of truth for all secrets and service endpoints in local development. It currently holds:
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project URL and anon key.
  - `GMAIL_USER`, `GMAIL_APP_PASSWORD` — SMTP credentials for sending email via Gmail.
- **`next.config.mjs`** — explicitly re-exposes two variables to the browser bundle via the `env` field: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. This is the only place where env vars are whitelisted for client-side access.
- **`vercel.json`** — declares build-time env (`NPM_CONFIG_LEGACY_PEER_DEPS`) but does not declare any application secrets; those are expected to be configured in Vercel's dashboard.
- **`src/supabaseClient.js`** — the single Supabase client factory that reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from `process.env` and exports a shared `supabase` instance used across the app.
- **`app/api/send-email/route.ts`** — server-only API route that reads `GMAIL_USER` and `GMAIL_APP_PASSWORD` directly from `process.env` to configure nodemailer, and also re-reads the Supabase env vars to create a per-request client for fetching admin email recipients from the `jmis_settings` table.

## How configuration is loaded and layered

1. **Local development**: `.env` is auto-loaded by Next.js. All four variables above are available as `process.env.*` in both server code and (for `NEXT_PUBLIC_*` prefixed ones) client code.
2. **Build-time exposure**: `next.config.mjs` maps `process.env.NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` into Next.js's `env` block so they are baked into the client bundle. No other env vars are exposed this way.
3. **Runtime fallbacks**: The send-email route uses `|| ''` / `|| null` fallbacks when reading Supabase env vars, and returns a 500 error with a descriptive message if `GMAIL_USER` or `GMAIL_APP_PASSWORD` are missing — effectively enforcing that these must be set before the email feature can run.
4. **Database-backed settings**: Some operational configuration (e.g., admin email recipient, other notification targets) is stored in the `jmis_settings` Supabase table and fetched at request time rather than from env vars. The email route falls back to querying this table when no explicit recipients are provided.

## Conventions observed

- **Secrets vs public config**: Secrets (`GMAIL_USER`, `GMAIL_APP_PASSWORD`) are read exclusively from server-side `process.env` and never exposed to the browser. Public-but-externalized values (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are explicitly whitelisted in `next.config.mjs` before being consumed on the client.
- **No dotenv loading in most files**: Only `src/keepAlive.js` calls `require('dotenv').config()`; the rest rely on Next.js's built-in `.env` loading. Legacy email service files under `src/api/` are commented out and still reference `REACT_APP_*` variables, indicating an older React setup that is no longer active.
- **Per-feature env groups**: Each external dependency owns its own env var namespace — Supabase uses `NEXT_PUBLIC_SUPABASE_*`, Gmail uses `GMAIL_*`. There is no unified prefix or config module.
- **Validation at call sites**: Missing env vars are checked inline where they are used (e.g., the email route checks `!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD` and returns a 500 JSON error). There is no central validation step.
- **Runtime overrides via database**: Operational data like email recipients is intentionally kept in the database (`jmis_settings.adminEmail`) so it can change without redeploying.

## Constraints and enforcement

- Client-side code cannot access arbitrary env vars; only those listed in `next.config.mjs` `env` block are injected into the browser bundle. This is enforced by Next.js itself.
- The email API will refuse to send mail unless both `GMAIL_USER` and `GMAIL_APP_PASSWORD` are present in the runtime environment; attempting to do so yields a 500 response with the text `Email service not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD environment variables.`
- On Vercel, the same variables must be added to the project's Environment Variables settings (the repo's `.env` is not deployed); `vercel.json` only declares build-related env.

## Key files

- `.env` — local environment variables
- `next.config.mjs` — client env whitelist and Next.js build config
- `src/supabaseClient.js` — shared Supabase client initialized from env
- `app/api/send-email/route.ts` — server-side email sender reading Gmail and Supabase env
- `vercel.json` — deployment env declaration
- `middleware.ts` — route-level auth gating (not env-based, but part of runtime behavior)
- `src/keepAlive.js` — legacy script that manually loads dotenv and references old `REACT_APP_*` vars