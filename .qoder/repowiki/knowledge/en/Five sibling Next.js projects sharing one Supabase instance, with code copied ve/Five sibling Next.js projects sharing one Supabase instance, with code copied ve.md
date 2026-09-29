---
kind: design
name: Five sibling Next.js projects sharing one Supabase instance, with code copied verbatim instead of a monorepo
source: session
category: adr
---

# Five sibling Next.js projects sharing one Supabase instance, with code copied verbatim instead of a monorepo

_Source: coding plans from commit period 7a0cefd → 460c90d — records intent at planning time; the implementation may lag or differ._

**Status:** accepted

## Context
The school platform needed five distinct frontends (admin dashboard, marketing website, staff portal, student portal, Expo mobile attendance app) that all read/write the same live Supabase database. A shared library would reduce duplication but couples builds and deploys.

## Decision drivers
- independent Vercel deployments per project
- no coupling between web apps and the mobile app
- preserve existing `next build` workflow
- avoid monorepo tooling risk

## Considered options
- **npm workspaces / shared UI package** _(rejected)_ — pros: single source of truth for shared components, auth helpers, CSS; cons: couples deploys across projects, breaks independent Vercel targets, adds tooling complexity to a repo that ships plain `next build`
- **Fresh admin copy + shared library** _(rejected)_ — pros: clean separation of old vs new admin; cons: forks audit trail, leaves two competing admin apps

## Decision
Create five sibling repositories under `builds/`, each with its own `package.json` and Vercel deploy. Shared files (`supabaseClient.js`, `authUtils.js`, `AdminPages.css`, audit logger) are copied verbatim into every project; no workspace or import-time coupling exists. All projects point at the same Supabase project via copied `.env.local` variables.

## Consequences
Code drift is possible between copies, but each project can be deployed independently and the mobile app has zero web-tooling dependency. The admin project evolves in place while CBT/result logic is duplicated byte-for-byte into other projects rather than edited in place.