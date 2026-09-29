---
kind: design
name: Verbatim copy of battle-tested Result/CBT components plus thin ScopeGate wrappers instead of refactoring
source: session
category: adr
---

# Verbatim copy of battle-tested Result/CBT components plus thin ScopeGate wrappers instead of refactoring

_Source: coding plans from commit period 7a0cefd → 460c90d — records intent at planning time; the implementation may lag or differ._

**Status:** accepted

## Context
`Result.jsx`, `CbtQuestions.jsx`, `QuizComponent.jsx`, `QuizHome.jsx`, and `ResultCardComponent.tsx` are already working and revenue-critical. Rewriting them to support staff/student scoping risks breaking the existing flows.

## Decision drivers
- regression safety on proven code
- revenue protection around results
- minimal change surface

## Considered options
- **Refactor core components to accept a scope/context prop** _(rejected)_ — pros: single implementation, no duplication; cons: rewrite of complex scoring/upload logic; high regression risk against 'perfectly working' features
- **Copy verbatim + add ScopeGate wrapper pages** — pros: original logic untouched; admin retains unrestricted version; staff/student get filtered option lists and defensive pre-checks; cons: code duplication across projects

## Decision
Copy the five immutable files byte-for-byte into the website, staff, and student projects. Scoping is applied by new wrapper pages (`ScopeGate`) that limit dropdowns/checkboxes to the user's assignments and perform a defensive re-check before upload. The originals in `jmischool` remain the canonical admin versions.

## Consequences
Duplication means future bug fixes must be propagated manually, but it isolates the risk: changes to the admin versions cannot silently alter staff/student behavior, and the revenue-critical result flow stays byte-compatible.