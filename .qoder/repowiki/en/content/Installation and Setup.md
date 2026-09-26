# Installation and Setup

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [README.md](file://README.md)
- [next.config.mjs](file://next.config.mjs)
- [vercel.json](file://vercel.json)
- [.npmrc](file://.npmrc)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [middleware.ts](file://middleware.ts)
- [app/api/send-email/route.ts](file://app/api/send-email/route.ts)
- [src/api/platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [src/api/email_notification_setup.sql](file://src/api/email_notification_setup.sql)
</cite>

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Dependency Analysis
7. Performance Considerations
8. Troubleshooting Guide
9. Conclusion
10. Appendices

## Introduction
This document provides a complete installation and setup guide for the JMI School Management System, a Next.js application integrated with Supabase for authentication and data storage. It covers prerequisites, local development setup, environment configuration, database migrations, and production deployment to Vercel with security best practices.

## Project Structure
The project is a Next.js App Router application that uses:
- Supabase client for authentication and database access
- Server routes under app/api for backend logic (e.g., email sending)
- Middleware for route protection checks
- SQL migration scripts under src/api for schema and feature setup

```mermaid
graph TB
A["Next.js App<br/>app/"] --> B["API Routes<br/>app/api/*"]
A --> C["Middleware<br/>middleware.ts"]
D["Supabase Client<br/>src/supabaseClient.js"] --> A
B --> E["Email API<br/>app/api/send-email/route.ts"]
F["SQL Migrations<br/>src/api/*.sql"] --> D
```

**Diagram sources**
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [app/api/send-email/route.ts:1-80](file://app/api/send-email/route.ts#L1-L80)

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)
- [README.md:1-37](file://README.md#L1-L37)
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [.npmrc:1-1](file://.npmrc#L1-L1)

## Core Components
- Next.js runtime and build scripts are defined in package.json.
- Environment variables for Supabase are exposed via next.config.mjs and consumed by src/supabaseClient.js.
- Route protection is handled by middleware.ts.
- Email sending is implemented as a server route in app/api/send-email/route.ts using nodemailer and Gmail SMTP.
- Database schema extensions and features are provided as SQL files under src/api.

Key responsibilities:
- Local dev server startup and commands
- Supabase client initialization with environment variables
- Protected routes and session handling hooks
- Email service configuration and error responses
- Database migrations for student portal and email notifications

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)
- [src/supabaseClient.js:3-7](file://src/supabaseClient.js#L3-L7)
- [middleware.ts:5-25](file://middleware.ts#L5-L25)
- [app/api/send-email/route.ts:6-16](file://app/api/send-email/route.ts#L6-L16)
- [src/api/platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)
- [src/api/email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)

## Architecture Overview
High-level flow for local development and production:
- The Next.js server runs locally or on Vercel.
- Frontend pages call the Supabase client initialized with public environment variables.
- Server routes handle sensitive operations (e.g., sending emails) using server-side environment variables.
- Middleware intercepts requests to enforce protected routes.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Next as "Next.js Server"
participant MW as "Middleware"
participant SB as "Supabase"
participant Email as "Gmail SMTP"
Dev->>Next : Start dev server
Next->>MW : Intercept request
MW-->>Next : Allow or block based on rules
Next->>SB : Initialize client with env vars
Note over Next,SB : Public keys only (anon key)
Next->>Email : Send email via server route (if needed)
Email-->>Next : Success or error response
Next-->>Dev : Rendered page or API response
```

**Diagram sources**
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)
- [src/supabaseClient.js:3-7](file://src/supabaseClient.js#L3-L7)
- [middleware.ts:5-25](file://middleware.ts#L5-L25)
- [app/api/send-email/route.ts:6-16](file://app/api/send-email/route.ts#L6-L16)

## Detailed Component Analysis

### Prerequisites
- Node.js: Use a recent LTS version compatible with Next.js 16.x.
- Package manager: npm, yarn, pnpm, or bun are supported per README.
- Supabase account and project for authentication and database.
- Optional: Gmail account with an App Password for email sending.

**Section sources**
- [README.md:5-15](file://README.md#L5-L15)
- [package.json:28-28](file://package.json#L28-L28)

### Local Development Setup
Steps:
1. Install dependencies:
   - npm install
   - yarn install
   - pnpm install
   - bun install
2. Configure environment variables:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - GMAIL_USER
   - GMAIL_APP_PASSWORD
3. Run the development server:
   - npm run dev
   - yarn dev
   - pnpm dev
   - bun dev
4. Open http://localhost:3000 in your browser.

Notes:
- Legacy peer deps are enabled via .npmrc and vercel.json to avoid dependency conflicts during install/build.
- The images remotePatterns allow localhost image optimization.

**Section sources**
- [README.md:5-15](file://README.md#L5-L15)
- [next.config.mjs:4-16](file://next.config.mjs#L4-L16)
- [vercel.json:6-8](file://vercel.json#L6-L8)
- [.npmrc:1-1](file://.npmrc#L1-L1)

### Environment Configuration
Required environment variables:
- NEXT_PUBLIC_SUPABASE_URL: Your Supabase project URL.
- NEXT_PUBLIC_SUPABASE_ANON_KEY: Supabase anonymous key for client-side access.
- GMAIL_USER: Sender email address for SMTP.
- GMAIL_APP_PASSWORD: Gmail App Password for SMTP authentication.

Where they are used:
- Supabase client reads NEXT_PUBLIC_* variables from process.env.
- Email server route reads GMAIL_* variables to configure nodemailer.

Security note:
- Do not commit secrets to version control. Use your hosting provider’s secret management (Vercel Environment Variables).

**Section sources**
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)
- [src/supabaseClient.js:3-7](file://src/supabaseClient.js#L3-L7)
- [app/api/send-email/route.ts:6-16](file://app/api/send-email/route.ts#L6-L16)

### Database Setup and Migrations
Run these SQL scripts in the Supabase SQL Editor to enable features:
- Student portal columns and indexes: platform_student_portal_setup.sql
- Email notification settings column: email_notification_setup.sql

After running migrations:
- Ensure tables exist for user roles and settings if required by your auth flow.
- Verify changes using the verification queries included in the scripts.

**Section sources**
- [src/api/platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)
- [src/api/email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)

### Authentication and Protected Routes
- The login UI integrates with Supabase Auth providers (e.g., Google).
- Middleware marks certain routes as protected; implement session checks as needed.
- User role checks may rely on custom tables (e.g., jmis_userauth) and admin flags.

Best practices:
- Enforce server-side authorization for sensitive endpoints.
- Use Supabase Row Level Security (RLS) policies to restrict data access.

**Section sources**
- [src/pages_components/Login.jsx:92-97](file://src/pages_components/Login.jsx#L92-L97)
- [middleware.ts:5-25](file://middleware.ts#L5-L25)

### Email Service Setup
- The server route at app/api/send-email/route.ts sends emails via Gmail SMTP using nodemailer.
- Required environment variables: GMAIL_USER and GMAIL_APP_PASSWORD.
- If credentials are missing, the endpoint returns a 500 error indicating misconfiguration.

Operational notes:
- Validate input fields before sending.
- Handle errors gracefully and return appropriate status codes.

**Section sources**
- [app/api/send-email/route.ts:6-16](file://app/api/send-email/route.ts#L6-L16)
- [app/api/send-email/route.ts:49-71](file://app/api/send-email/route.ts#L49-L71)

## Dependency Analysis
Core runtime dependencies include Next.js, React, Supabase JS client, and Nodemailer. Optional dependencies include payment integrations.

```mermaid
graph LR
P["package.json"] --> N["Next.js"]
P --> R["React"]
P --> S["@supabase/supabase-js"]
P --> E["nodemailer"]
P --> O["Optional: flutterwave-react-v3"]
```

**Diagram sources**
- [package.json:15-45](file://package.json#L15-L45)

**Section sources**
- [package.json:15-45](file://package.json#L15-L45)

## Performance Considerations
- Enable legacy peer deps to avoid install-time conflicts (already configured).
- Use Supabase indexes where applicable to optimize queries.
- Keep environment variables minimal and secure to reduce overhead.
- Avoid heavy client-side processing; offload to server routes when necessary.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing Supabase environment variables:
  - Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set locally and on Vercel.
- Email sending fails:
  - Verify GMAIL_USER and GMAIL_APP_PASSWORD are set.
  - Check that Gmail App Password is generated and valid.
  - Confirm network access to smtp.gmail.com:587.
- Build/install errors due to peer dependencies:
  - Legacy peer deps are enabled via .npmrc and vercel.json; ensure consistent usage across environments.
- Protected routes not enforced:
  - Implement session validation in middleware beyond console logging.
  - Use Supabase auth helpers to verify sessions server-side.

Port configuration:
- Default dev server runs on port 3000.
- To change the port, set the PORT environment variable when starting the server.

**Section sources**
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)
- [app/api/send-email/route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)
- [.npmrc:1-1](file://.npmrc#L1-L1)
- [vercel.json:6-8](file://vercel.json#L6-L8)
- [middleware.ts:19-25](file://middleware.ts#L19-L25)

## Conclusion
You now have the steps to install, configure, and run the JMI School Management System locally, apply database migrations, and deploy to Vercel securely. Follow the environment variable guidelines and security recommendations to protect credentials and ensure robust operation in production.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Production Deployment to Vercel
- Connect your repository to Vercel and deploy.
- Add environment variables in Vercel dashboard:
  - NEXT_PUBLIC_SUPABASE_URL
  - NEXT_PUBLIC_SUPABASE_ANON_KEY
  - GMAIL_USER
  - GMAIL_APP_PASSWORD
- Ensure vercel.json settings remain intact for output directory and legacy peer deps.

**Section sources**
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)

### Security Considerations for Production
- Never commit secrets; use Vercel environment variables.
- Restrict Supabase anon key scope using Row Level Security policies.
- Validate all inputs in server routes and return safe error messages.
- Rotate Gmail App Passwords periodically and limit access to essential services.
- Monitor logs for unauthorized access attempts and misconfigurations.

[No sources needed since this section provides general guidance]