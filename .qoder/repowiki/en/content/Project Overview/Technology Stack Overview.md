# Technology Stack Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [tsconfig.json](file://tsconfig.json)
- [README.md](file://README.md)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [app/api/send-email/route.ts](file://app/api/send-email/route.ts)
- [src/api/emailNotificationService.js](file://src/api/emailNotificationService.js)
- [src/components/GraphComponent.jsx](file://src/components/GraphComponent.jsx)
- [app/globals.css](file://app/globals.css)
- [src/pages_components/NewPaymentWithPaystack.jsx](file://src/pages_components/NewPaymentWithPaystack.jsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document provides a comprehensive overview of the technology stack powering the application. It explains how Next.js, React, Supabase, Bootstrap, Chart.js, Paystack, and EmailJS fit together to deliver a modern, scalable school management platform. The focus is on architecture, compatibility, deployment considerations, build system, development workflow, performance characteristics, and environment setup.

## Project Structure
The project follows the Next.js App Router structure with server routes under app/api and client components throughout the app directory. Configuration files include Next.js configuration, TypeScript settings, and package definitions. Styling is centralized via global CSS that imports Bootstrap.

```mermaid
graph TB
A["Next.js App (App Router)"] --> B["Server Routes<br/>app/api/*"]
A --> C["Client Pages & Layouts<br/>app/*"]
C --> D["React Components<br/>src/components/*"]
C --> E["Page Components<br/>src/pages_components/*"]
D --> F["Supabase Client<br/>src/supabaseClient.js"]
B --> G["Email API Route<br/>app/api/send-email/route.ts"]
E --> H["Charts via Chart.js<br/>src/components/GraphComponent.jsx"]
A --> I["Global Styles<br/>app/globals.css"]
```

**Diagram sources**
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [app/globals.css:1-43](file://app/globals.css#L1-L43)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-42](file://app/api/send-email/route.ts#L1-L42)
- [src/components/GraphComponent.jsx:1-28](file://src/components/GraphComponent.jsx#L1-L28)

**Section sources**
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [app/globals.css:1-43](file://app/globals.css#L1-L43)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-42](file://app/api/send-email/route.ts#L1-L42)
- [src/components/GraphComponent.jsx:1-28](file://src/components/GraphComponent.jsx#L1-L28)

## Core Components
- Next.js 16.1.0: Application framework providing routing, server-side rendering, API routes, and build tooling.
- React 19.2.3: UI library for building interactive components.
- Supabase: Backend-as-a-Service for authentication, database, and real-time features.
- Bootstrap 5.3.8: CSS framework for responsive layout and UI components.
- Chart.js with react-chartjs-2: Data visualization library for dashboards.
- Paystack: Payment processing integration for secure transactions.
- EmailJS: Frontend email service integration (declared dependency).
- Nodemailer: Server-side email transport used by the Next.js API route.

Why these technologies were chosen:
- Next.js + React provide a modern full-stack framework with strong developer experience, SSR/SSG capabilities, and a large ecosystem.
- Supabase offers a managed Postgres database, auth, and APIs out of the box, reducing backend complexity.
- Bootstrap ensures consistent, accessible UI components and rapid styling.
- Chart.js delivers performant, flexible charts for analytics dashboards.
- Paystack integrates seamlessly for payments in supported regions.
- EmailJS enables client-side email sending when configured; the project also includes a server-side email route using Nodemailer for robust delivery.

Version compatibility highlights:
- Next.js 16.1.0 with React 19.2.3 enforced via resolutions.
- Bootstrap 5.3.8 imported globally.
- Chart.js 4.x with react-chartjs-2 5.x.
- Supabase JS SDK v2.
- TypeScript 5.9.3 with strict mode enabled.

Build system and development workflow:
- npm scripts: dev, build, start, lint.
- TypeScript compiler options enable strict mode, JSX transform, module resolution compatible with bundlers, and path aliases (@/*).
- ESLint configured via eslint-config-next aligned with Next.js version.

Deployment considerations:
- Environment variables for Supabase URL and anon key are exposed to the browser via Next.js env config.
- Image optimization allows localhost remote patterns.
- Vercel deployment guidance included in README.

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)
- [README.md:1-37](file://README.md#L1-L37)

## Architecture Overview
The application uses a hybrid approach:
- Client components render UI and interact with Supabase directly for data operations.
- Server routes handle sensitive operations like sending emails via Nodemailer.
- Global styles import Bootstrap for consistent UI.
- Charts fetch data from Supabase and visualize it using Chart.js.

```mermaid
graph TB
subgraph "Frontend"
UI["React Components"]
Charts["Chart.js Visualizations"]
end
subgraph "Backend"
API["Next.js API Routes"]
DB["Supabase Database"]
Auth["Supabase Auth"]
Email["Nodemailer SMTP"]
end
UI --> DB
UI --> Auth
UI --> Charts
API --> DB
API --> Email
```

**Diagram sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-42](file://app/api/send-email/route.ts#L1-L42)
- [src/components/GraphComponent.jsx:1-28](file://src/components/GraphComponent.jsx#L1-L28)
- [app/globals.css:1-43](file://app/globals.css#L1-L43)

## Detailed Component Analysis

### Next.js Framework and Build System
- Provides App Router, server routes, and optimized builds.
- Environment variables for Supabase are exposed to the client through next.config.mjs.
- TypeScript configuration enables strict type checking and modern module resolution.

Key points:
- Strict mode and incremental compilation improve DX and build times.
- Path alias @/* simplifies imports.
- ESLint integration ensures code quality.

**Section sources**
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)
- [package.json:1-56](file://package.json#L1-L56)

### React UI Components
- React 19.2.3 powers all UI components.
- Components use hooks and state to manage user interactions and data fetching.
- Integration with Supabase client for direct database access.

**Section sources**
- [src/components/GraphComponent.jsx:1-28](file://src/components/GraphComponent.jsx#L1-L28)
- [src/pages_components/NewPaymentWithPaystack.jsx:1-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L22)

### Supabase Backend Services and Database
- Supabase client initialized with environment variables.
- Used across components for reading/writing data and authentication.
- Admin dashboard graphs fetch student and payment data from Supabase.

Operational notes:
- Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
- Use Row Level Security policies to protect data.

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/components/GraphComponent.jsx:47-63](file://src/components/GraphComponent.jsx#L47-L63)

### Bootstrap Styling
- Bootstrap 5.3.8 is imported globally in app/globals.css.
- Provides grid system, utilities, and prebuilt components.
- Custom CSS variables define theme tokens for light/dark modes.

Best practices:
- Prefer utility classes for quick styling while maintaining custom overrides where needed.
- Keep component-specific styles minimal and scoped.

**Section sources**
- [app/globals.css:1-43](file://app/globals.css#L1-L43)
- [package.json:1-56](file://package.json#L1-L56)

### Chart.js Data Visualization
- react-chartjs-2 wraps Chart.js for declarative chart rendering.
- Registers necessary Chart.js modules (Bar, Pie, Line, Doughnut).
- Fetches data from Supabase and computes metrics for dashboards.

Performance tips:
- Avoid excessive re-renders by memoizing chart data.
- Limit dataset sizes or paginate data before visualization.

**Section sources**
- [src/components/GraphComponent.jsx:1-28](file://src/components/GraphComponent.jsx#L1-L28)
- [src/components/GraphComponent.jsx:65-101](file://src/components/GraphComponent.jsx#L65-L101)

### Paystack Payment Processing
- Payment page component integrates a payment gateway button.
- Handles form validation, user selection, and post-payment actions.
- Uses Supabase to record payment details and generate receipts.

Security considerations:
- Never expose secret keys in client code.
- Validate and reconcile payment events server-side if possible.

Note: The current implementation references Flutterwave components conditionally; ensure the intended Paystack integration is correctly wired and secrets are managed securely.

**Section sources**
- [src/pages_components/NewPaymentWithPaystack.jsx:1-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L22)
- [src/pages_components/NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)

### Email Functionality (EmailJS and Nodemailer)
- EmailJS is declared as a dependency for potential client-side email sending.
- The active server-side email flow uses Next.js API route with Nodemailer over Gmail SMTP.
- EmailNotificationService calls /api/send-email with recipients and message payload.

Environment requirements:
- Set GMAIL_USER and GMAIL_APP_PASSWORD for SMTP authentication.
- Configure admin email in jmis_settings table for dynamic recipient resolution.

Reliability:
- Server-side email sending avoids client-side CORS and secret exposure issues.
- Add retry logic and monitoring for production resilience.

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)
- [app/api/send-email/route.ts:1-42](file://app/api/send-email/route.ts#L1-L42)
- [src/api/emailNotificationService.js:78-114](file://src/api/emailNotificationService.js#L78-L114)

## Dependency Analysis
The following diagram maps core dependencies and their roles:

```mermaid
graph LR
Next["Next.js 16.1.0"] --> React["React 19.2.3"]
Next --> TS["TypeScript 5.9.3"]
Next --> ESLint["ESLint + eslint-config-next"]
React --> Bootstrap["Bootstrap 5.3.8"]
React --> ChartJS["Chart.js + react-chartjs-2"]
React --> Supabase["@supabase/supabase-js"]
Next --> Nodemailer["Nodemailer"]
Next --> EmailJS["@emailjs/browser"]
```

**Diagram sources**
- [package.json:1-56](file://package.json#L1-L56)

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)

## Performance Considerations
- Rendering:
  - Use Next.js App Router benefits (server components where appropriate) to reduce client bundle size.
  - Lazy-load heavy components and libraries (e.g., dynamic imports for non-critical features).
- Data Access:
  - Minimize Supabase queries; cache results at the component level or use React Query/SWR if needed.
  - Paginate large datasets before rendering charts.
- Styling:
  - Leverage Bootstrap utilities to avoid custom CSS bloat.
  - Defer non-critical CSS and preload critical assets.
- Payments:
  - Offload sensitive operations to server routes; validate webhooks server-side.
- Email:
  - Batch notifications where possible; avoid unnecessary sends.
  - Monitor SMTP rate limits and implement retries/backoff.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Supabase connection errors:
  - Verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in the hosting environment.
  - Check network requests to Supabase endpoints for 4xx/5xx responses.
- Email sending failures:
  - Confirm GMAIL_USER and GMAIL_APP_PASSWORD are correct and the account has 2FA enabled.
  - Review server logs for SMTP authentication errors.
  - Ensure admin email is configured in jmis_settings.
- Chart rendering problems:
  - Ensure Chart.js modules are registered before creating charts.
  - Validate data shapes match expected formats.
- Payment integration issues:
  - Verify public keys and transaction references are generated securely.
  - Inspect browser console for client-side errors and server logs for reconciliation steps.

**Section sources**
- [app/api/send-email/route.ts:1-42](file://app/api/send-email/route.ts#L1-L42)
- [src/api/emailNotificationService.js:78-114](file://src/api/emailNotificationService.js#L78-L114)
- [src/components/GraphComponent.jsx:1-28](file://src/components/GraphComponent.jsx#L1-L28)

## Conclusion
The stack combines a modern frontend (Next.js + React), a managed backend (Supabase), a robust styling system (Bootstrap), rich visualizations (Chart.js), secure payments (Paystack), and reliable email delivery (Nodemailer via Next.js API routes, with EmailJS available for client-side scenarios). This combination balances developer productivity, scalability, and operational simplicity. Proper environment configuration, security practices, and performance optimizations will ensure a smooth user experience and maintainable codebase.

[No sources needed since this section summarizes without analyzing specific files]