---
kind: logging_system
name: Logging System — Ad-hoc console.log with Audit Trail via Supabase
category: logging_system
scope:
    - '**'
source_files:
    - src/api/auditLog.js
    - app/api/send-email/route.ts
    - app/middleware.ts
    - app/admin-layout.tsx
    - app/api/staff-accounts/route.ts
    - app/api/student-accounts/route.ts
    - app/api/staff-accounts/[id]/route.ts
    - app/api/student-accounts/[id]/route.ts
    - src/api/emailClient.js
    - app/resultCardComponent/page.tsx
---

## What system/approach is used

The repository does **not** use a dedicated logging framework (no Winston, Pino, Bunyan, Morgan, or similar). Logging is implemented entirely through Node/React built-in `console` calls (`console.log`, `console.error`, `console.warn`) scattered across API routes and components. The only structured, persistent "logging" facility is an audit trail helper that writes admin actions into the `jmis_auditlogs` Supabase table.

## Key files and packages

- `src/api/auditLog.js` — central audit logger; fire-and-forget inserts into `jmis_auditlogs` with actor email, role, action, target table, record id, and JSONB details. It intentionally excludes developer emails and never throws into user flows so audit failures cannot break the app.
- `app/api/send-email/route.ts` — uses `console.log` / `console.error` with emoji-prefixed tags like `📧 [API]`, `✅ [API]`, `❌ [API]` to mark request lifecycle events for email sending.
- `app/middleware.ts` — logs protected route access via `console.log('Protected route accessed:', request.nextUrl.pathname)`.
- `app/admin-layout.tsx` — catches authorization errors with `console.error('Error checking authorization:', error)`.
- `app/api/staff-accounts/route.ts`, `app/api/student-accounts/route.ts`, and their `[id]/route.ts` counterparts — log POST/PATCH errors with `console.error('<endpoint> <method> error:', error)`.
- `src/api/emailClient.js` — logs successful sends and errors, plus a Vercel-deployment fallback path that prints subject/text instead of sending.
- `app/resultCardComponent/page.tsx` — debug `console.log` statements for URL parameters and parsed data.

## Architecture and conventions

1. **No centralized logger module.** There is no shared `logger.js` or `log.js`; each file imports nothing related to logging and calls `console.*` directly.
2. **Audit trail as the only structured sink.** `logAction(supabase, { email, role, action, targetTable, recordId, details })` is the sole function that persists log-like records. It targets the `jmis_auditlogs` table and stores a `details` JSONB field for before/after snapshots. Calls are fire-and-forget (`.then(...).catch(...)`) so they do not block the caller.
3. **Tagged console output in API routes.** Email and account-management routes prefix messages with human-readable tags (`[API]`, `[audit]`) and emojis to visually distinguish success/error paths in server logs.
4. **Dev-only exclusion.** Developer emails listed in `DEV_EMAILS_EXCLUDED` are intentionally skipped by the audit logger, preventing noise from test accounts.
5. **Environment-aware behavior.** `emailClient.js` detects Vercel deployment and falls back to printing email content to stdout rather than actually sending, demonstrating a simple environment-based switch in logging behavior.

## Conventions and constraints

- **Audit failures must not break the app.** The audit logger wraps all DB writes in try/catch and `.catch` handlers, emitting `console.warn('[audit] ...')` on failure. This is enforced by the code structure — callers do not await the insert.
- **Developer accounts are intentionally NOT tracked.** Any entry whose email matches `DEV_EMAILS_EXCLUDED` (case-insensitive) or equals `'Unknown User'` is dropped before insertion.
- **Fire-and-forget pattern.** Audit inserts are dispatched without awaiting, ensuring UI/request latency is unaffected by audit persistence.
- **No log-level configuration.** All output goes to standard output/stderr via `console.*`; there is no mechanism to filter by severity or disable logs at runtime.
- **No transport abstraction.** Logs are either printed to the process console (Node/Next.js server logs) or written to the `jmis_auditlogs` database table; there is no unified sink or external service integration.