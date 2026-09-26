---
kind: frontend_style
name: Bootstrap + CSS Variables Design System with Dark/Light Theme
category: frontend_style
scope:
    - '**'
source_files:
    - app/globals.css
    - src/utils/theme.js
    - src/styles/AdminPages.css
    - src/index.css
    - src/App.css
    - postcss.config.js
    - next.config.mjs
    - app/layout.tsx
    - app/admin-layout.tsx
    - src/components/Navbar.jsx
    - src/components/NavbarWeb.jsx
    - src/components/SideNav.jsx
---

## Approach

The Rhema E.S. School Management System uses a hybrid styling approach:

1. **Bootstrap 5** as the base component library (both `bootstrap` CSS and `react-bootstrap` components).
2. **CSS custom properties (variables)** declared in `app/globals.css` for theming, colors, and layout tokens.
3. **Per-feature CSS files** under `src/styles/`, one stylesheet per major page/component, imported alongside the feature's JS/TSX.
4. A **light/dark theme toggle** driven by a `data-theme="light|dark"` attribute on `<html>` and persisted in `localStorage` (`jmis-theme`).

There is no Tailwind, SCSS, CSS Modules, or design-token framework — plain `.css` files only. PostCSS is configured but empty (`postcss.config.js` exports `{}`), so no transformation pipeline beyond what Next.js provides.

## Key Files

- `app/globals.css` — global CSS variables, Bootstrap import, sidebar theme palette, shared admin utility classes (`.admin-container`, `.admin-card`, `.admin-input`, `.admin-text-primary`, `.admin-text-secondary`), and all sidebar navigation styles (`.sidenav-*`).
- `src/utils/theme.js` — theme persistence helpers (`getStoredTheme`, `getSystemTheme`, `getEffectiveTheme`, `applyTheme`, `toggleTheme`) that read/write `document.documentElement.setAttribute("data-theme", ...)` and `localStorage["jmis-theme"]`.
- `src/styles/AdminPages.css` — shared design system for admin form/table pages (class_payment, other_payment, termly_fees, payments, student, midterm_result, setting) defining the `.ap-*` class family: page shell (`.ap-page`), header (`.ap-head`, `.ap-title`, `.ap-title-ic`), pills (`.ap-pill`), buttons (`.ap-btn`), cards (`.ap-card`), tables, modals.
- `src/styles/*.css` — per-feature sheets: `About.css`, `AdminDashboardGraphs.css`, `Attendance.css`, `CbtQuestions.css`, `Chat.css`, `Confirmation.css`, `Contact.css`, `DetailedResults.css`, `Facilities.css`, `FullStudent.css`, `Gallery.css`, `Home.css`, `LessonPlanDoc.css`, `NavbarWeb.css`, `NewPayment.css`, `NewStudent.css`, `QuizComponent.css`, `QuizHome.css`, `Result.css`, `ResultCardComponent.css`, `Testimonials.css`, `fullpayment.css`, `herostyles.css`, `settings.css`.
- `src/index.css` — legacy app-shell styles (body font stack, `.nav`, `.site-title`).
- `src/App.css` — leftover Create React App template styles plus global scrollbar overrides.
- `app/layout.tsx`, `app/admin-layout.tsx`, `src/components/Navbar.jsx`, `src/components/NavbarWeb.jsx`, `src/components/SideNav.jsx`, `src/components/Testimonials.jsx` — import Bootstrap CSS and/or `react-bootstrap` components.

## Architecture & Conventions

### CSS Variable Tokens
All colors flow through CSS variables defined in `app/globals.css` under `:root`, grouped into two families:

- Global UI tokens: `--background`, `--foreground`, `--container-bg`, `--card-bg`, `--card-border`, `--text-primary`, `--text-secondary`, `--input-bg`, `--input-border`, `--shadow-color`, `--warning-bg`.
- Sidebar tokens: `--snav-bg`, `--snav-fg`, `--snav-heading`, `--snav-muted`, `--snav-link`, `--snav-hover-bg`, `--snav-hover-fg`, `--snav-active-bg`, `--snav-active-fg`, `--snav-active-icon`, `--snav-border`, `--snav-shadow`, `--snav-divider`, `--snav-chip-bg`, `--snav-chip-fg`, `--snav-btn-bg`, `--snav-btn-bg-hover`, `--snav-signout-bg`, `--snav-signout-fg`, `--snav-signout-bg-hover`, `--snav-signout-fg-hover`, `--snav-scroll-thumb`, `--snav-logo-border`.

Each token has three definitions: default light values, a `prefers-color-scheme: dark` block guarded by `:root:not([data-theme="light"]):not([data-theme="dark"])`, and explicit `[data-theme="dark"]` / `[data-theme="light"]` overrides. This means:
- If JS is disabled, the OS preference applies automatically.
- If JS is enabled, the user's stored choice wins.
- The sidebar palette switches together with the rest of the app.

### Theme Toggle Mechanism
`src/utils/theme.js` exposes `applyTheme(theme)` which sets `document.documentElement.setAttribute("data-theme", theme)` and writes to `localStorage["jmis-theme"]`. Components call `toggleTheme()` to flip between `light` and `dark`. The CSS selectors `:root[data-theme="dark"]` and `:root[data-theme="light"]` drive the visual switch.

### Component Library Usage
- **Bootstrap CSS** is imported via `@import "bootstrap/dist/css/bootstrap.min.css"` in `app/globals.css` and also re-imported in several layout/page files (`app/layout.tsx`, `app/admin-layout.tsx`, `src/components/Navbar.jsx`, `src/components/NavbarWeb.jsx`, `src/components/SideNav.jsx`, `src/components/Testimonials.jsx`).
- **react-bootstrap** components are used directly: `Button`, `Container`, `Form`, `Nav`, `NavDropdown`, `Navbar`, `Offcanvas`, `Modal`, `Table`, `Badge`, `Col`, `Spinner`, `Carousel`.
- Custom components live in `src/components/` (public site: `Hero`, `About`, `Contact`, `Facilities`, `Gallery`, `Testimonials`, `Footer`, `Navbar`, `NavbarWeb`, `SideNav`, `ProtectedRoute`, `UnauthorizedModal`, `Card`, `Chat`, `AdminChat`, `AdminLessonPlans`, `BottomNav`, `LessonPlanDoc`, `GraphComponent`) and `src/pages_components/` (admin features: `AttendanceTaker`, `AuditLogs`, `CbtQuestions`, `ClassPayment`, `CompletionExam`, `Confirmation`, `DataTools`, `Enquiries`, `EssayExam`, `FullPayment`, `FullStudent`, `Home`, `IdCards`, `Login`, `MidtermResult`, `NewPayment`, `OtherPayment`, `QuizComponent`, `QuizHome`, `Receipt`, `Result`, `SecretaryView`, `Setting`, `StaffAccounts`, `StaffAttendance`, `SuccesLogin`, `TermlyFees`, `Web`).

### Naming Conventions Observed
- Feature-scoped CSS classes use a consistent prefix per file: `.ap-*` in `AdminPages.css`, `.sidenav-*` for sidebar, `.idcard-select-check*` for ID card selection chips.
- Admin page shells consistently wrap content in `.ap-page` with `.ap-head` / `.ap-title` / `.ap-sub` / `.ap-pills` / `.ap-actions` / `.ap-card`.
- Buttons follow `.ap-btn` with modifier variants: `.primary`, `.green`, `.blue`, `.amber`, `.red`, `.soft`, `.ghost`, `.sm`.
- Title icons use `.ap-title-ic` with color modifiers `.blue`, `.amber`.
- Pills use `.ap-pill` with modifiers `.blue`, `.amber`, `.red`.
- Colors are expressed as hard-coded hex values inside gradients (e.g. `linear-gradient(120deg, #1e5128, #4e9f38)` for primary green) rather than through CSS variables, except where they must adapt to dark mode.

### Responsive Strategy
No media-query breakpoints are defined in the project's own CSS; responsiveness relies on Bootstrap's grid/utility classes and flexbox layouts. There is no dedicated responsive breakpoint system.

### What Is NOT Used
- No Tailwind configuration (`tailwind.config.*` absent).
- No SCSS/Sass processing (`postcss.config.js` is empty).
- No CSS Modules or CSS-in-JS libraries.
- No design-token JSON/YAML source — tokens are inline CSS variables.
- No component-level scoped stylesheets; styles are global `.css` files.

## Rules Enforced by the Codebase

- Theme state is always represented as `data-theme="light|dark"` on `<html>` and persisted under the key `jmis-theme` in `localStorage` (enforced by `src/utils/theme.js`).
- All themeable colors go through CSS variables on `:root`; new theme-aware colors should be added as `--var-name` entries in both the light and dark blocks of `app/globals.css`.
- New admin page UIs should reuse the `.ap-*` component classes from `src/styles/AdminPages.css` rather than inventing ad-hoc button/card styles.
- Bootstrap CSS is imported at the application entry points (`app/globals.css`, `app/layout.tsx`, `app/admin-layout.tsx`, and individual components that need it); importing it elsewhere is redundant but harmless.