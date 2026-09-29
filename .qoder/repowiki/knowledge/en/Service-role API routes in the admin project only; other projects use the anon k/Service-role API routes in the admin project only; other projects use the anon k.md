---
kind: design
name: Service-role API routes in the admin project only; other projects use the anon key
source: session
category: adr
---

# Service-role API routes in the admin project only; other projects use the anon key

_Source: coding plans from commit period 7a0cefd → 460c90d — records intent at planning time; the implementation may lag or differ._

**Status:** accepted

## Context
Staff/student account provisioning, profile updates, and status changes require Supabase admin privileges, but the website, staff portal, student portal, and mobile app must not hold a service role key.

## Decision drivers
- service key never leaves the admin project server bundle
- each route re-validates caller session + admin/dev membership before mutating
- other projects authenticate via Supabase anon key + RLS

## Considered options
- **Service role in every project's env** _(rejected)_ — pros: simpler client calls from any frontend; cons: service key shipped to every deployment surface; higher exposure risk
- **Centralized backend API gateway** _(rejected)_ — pros: single auth boundary; cons: new infrastructure to operate; contradicts the sibling-project model

## Decision
Only `jmischool` (admin) receives `SUPABASE_SERVICE_ROLE_KEY` in its server-only environment. Provisioning endpoints (`app/api/staff-accounts/route.ts`, `app/api/student-accounts/route.ts`) verify `supabase.auth.getUser()` from the cookie and admin/dev membership before calling `supabase.auth.admin.createUser` / `signOut`. Website/staff/student/mobile call Supabase directly with the anon key.

## Consequences
Cross-project mutations go through the admin project's Next.js App Router, adding one network hop but containing the service key to one deployment. Every mutating route returns 401 when the caller is not an authorized admin/dev.