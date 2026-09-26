---
kind: error_handling
name: Error Handling in Rhema E.S. School Management System
category: error_handling
scope:
    - '**'
source_files:
    - middleware.ts
    - app/admin-layout.tsx
    - app/api/send-email/route.ts
    - app/api/staff-accounts/[id]/route.ts
    - src/utils/chatApi.js
    - src/api/auditLog.js
    - src/components/Chat.jsx
    - src/components/Contact.jsx
    - src/keepAlive.js
---

## Overview

The repository has no dedicated error-handling framework, custom error classes, or centralized error middleware. Errors are handled ad hoc using plain JavaScript `try/catch`, `throw new Error(...)`, and Next.js `NextResponse.json({ error: ... }, { status })` responses. There is no global error boundary, no `error.tsx`/`global-error.tsx`, and no `unhandledrejection` handler.

## Server API routes (`app/api/*`)

- **`app/api/send-email/route.ts`**: The canonical pattern — a single `try/catch` around the whole handler; validation failures return `NextResponse.json({ error: '...' }, { status: 400|500 })`; the outer `catch` returns `{ error: 'Failed to send email', details: error.message }` with status 500. Supabase client errors are destructured as `{ data, error }` and checked inline before proceeding.
- **`app/api/staff-accounts/[id]/route.ts`**: Same shape — early-return JSON errors for missing params (400), unknown action (400), not found (404), invalid status (400), DB update failures (500). Secondary calls that must not fail (e.g. `admin.auth.admin.updateUserById`, `signOut`) are wrapped in their own `try/catch { /* ignore */ }` blocks so they cannot bubble up.
- Other route files follow the same convention: validate input → call Supabase admin client → check `.error` → return `NextResponse.json({ error: ... })` with an appropriate HTTP status.

## Client-side components

- **`src/components/Chat.jsx`**: Every async user action (`openConversation`, `sendMessage`, `editMessage`, `deleteMessage`, `uploadAttachment`, contact picker) wraps its call in `try/catch` and surfaces the message via `react-toastify` (`toast.error(e.message || "...")`). Network/listen errors during polling are swallowed with empty `catch (_) {}` blocks so UI state remains stable.
- **`src/components/Contact.jsx`**: Uses EmailJS; on non-200 response it `throw new Error("Failed to send the message. Please try again.")`, which is caught by the surrounding `try/catch` and rendered into an `errorMessage` state variable shown in JSX.
- **`src/pages_components/MidtermResultCardComponent.tsx`** and **`src/pages_components/ResultCardComponent.tsx`**: Each Supabase query is individually wrapped in `try/catch`; errors are logged but do not crash the page.

## Utility / shared layer

- **`src/utils/chatApi.js`**: Pure functions that throw the raw Supabase error upward (`if (error) throw error;`). Callers (the Chat component) are responsible for catching and presenting them. Validation errors use explicit `throw new Error(...)` (e.g. file size > 2 MB).
- **`src/api/auditLog.js`**: Explicitly documented as fire-and-forget: `logAction` never throws into user flows — audit failures only log via `console.warn('[audit] ...')`. Developer emails are intentionally excluded from logging.
- **`src/keepAlive.js`**: Converts a Supabase `.error` into `throw new Error(error.message)` inside a `try/catch` that logs via `console.error` and continues running.

## Middleware & authorization

- **`middleware.ts`**: A Next.js App Router middleware that lists protected routes and currently only logs access (`console.log('Protected route accessed:', ...)`) — it does not enforce auth or return error responses. Real authorization lives in **`app/admin-layout.tsx`**, which catches authorization failures, sets `isAuthorized = false`, and renders `<UnauthorizedModal />` instead of throwing.
- **`src/utils/authUtils.js`** (referenced by admin layout): Role checks (`isAdmin`, `isDev`, `isSecretary`) used to gate rendering.

## Conventions observed

1. **Server routes return structured JSON errors**: every failure path in `app/api/*` returns `NextResponse.json({ error: string }, { status: number })` rather than throwing unhandled exceptions.
2. **Supabase client errors are destructured inline**: patterns like `const { data, error } = await supabase.from(...)` followed by `if (error) return NextResponse.json({ error: ... })` or `throw error` are used consistently across `chatApi.js` and route handlers.
3. **Non-critical side effects swallow errors**: audit logging (`auditLog.js`), secondary Auth metadata syncs (`staff-accounts/[id]/route.ts`), and background polling (`Chat.jsx`) use `try/catch` with `console.warn`/`console.error` and empty catch bodies so failures do not propagate.
4. **Client UI errors surface via toast or state**: user-facing components use `react-toastify.toast.error(...)` or local `errorMessage` state rather than alerting or crashing.
5. **No sentinel error types**: there is no `errors/` directory, no custom `AppError` class, and no error-code enum. All errors are plain strings or thrown `Error` instances.
6. **No global error boundary or Next.js `error.tsx`**: error handling is localized per route/component.
7. **Validation uses early-return JSON**: malformed requests get 400 responses with descriptive `{ error }` payloads before any business logic runs.