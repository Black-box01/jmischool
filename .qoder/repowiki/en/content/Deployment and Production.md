# Deployment and Production

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [vercel.json](file://vercel.json)
- [middleware.ts](file://middleware.ts)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [app/api/send-email/route.ts](file://app/api/send-email/route.ts)
- [app/api/health/route.ts](file://app/api/health/route.ts)
- [.gitignore](file://.gitignore)
- [tsconfig.json](file://tsconfig.json)
- [README.md](file://README.md)
- [FINAL_DEPLOYMENT_READY.md](file://FINAL_DEPLOYMENT_READY.md)
- [VERCEL_DEPLOYMENT_FIX.md](file://VERCEL_DEPLOYMENT_FIX.md)
- [COMPLETE_DEPLOYMENT_FIX.md](file://COMPLETE_DEPLOYMENT_FIX.md)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive deployment and production guidance for the JMI School Management System, a Next.js 16 application deployed on Vercel with Supabase as the data layer. It covers build configuration, environment variable management, production optimization, Vercel pipeline setup, custom domain and SSL configuration, database connection and backup strategies, monitoring and logging, scaling and CDN considerations, security hardening, compliance for educational data, and troubleshooting procedures.

## Project Structure
The project is a Next.js App Router application with server-side API routes under app/api, client components under src/components, and shared utilities under src/utils. Build and runtime behavior are controlled by next.config.mjs, vercel.json, package.json scripts, and TypeScript configuration. Environment variables are injected via Vercel and consumed at runtime by both client and server code.

```mermaid
graph TB
subgraph "Next.js App"
A["App Router Pages<br/>app/*"]
B["Server Routes<br/>app/api/*"]
C["Middleware<br/>middleware.ts"]
end
subgraph "Build & Runtime"
D["next.config.mjs"]
E["vercel.json"]
F["package.json"]
G["tsconfig.json"]
end
subgraph "External Services"
H["Supabase (DB + Auth)"]
I["Vercel (Hosting + CDN)"]
J["Gmail SMTP (Email)"]
end
A --> B
C --> A
D --> A
E --> I
F --> D
G --> D
B --> H
B --> J
A --> H
```

**Diagram sources**
- [next.config.mjs:1-19](file://next.config.mjs#L1-L19)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [package.json:1-56](file://package.json#L1-L56)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [package.json:1-56](file://package.json#L1-L56)
- [next.config.mjs:1-19](file://next.config.mjs#L1-L19)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)

## Core Components
- Build system: Next.js 16 with standard npm scripts; Vercel uses outputDirectory .next.
- Environment variables: Supabase URL and anon key exposed to the browser; Gmail credentials used server-side only.
- Middleware: Route protection scaffolding for protected pages.
- Data layer: Supabase client initialized from environment variables.
- Email service: Server route sends emails via Gmail SMTP using environment variables.
- Health check: Simple GET endpoint for uptime monitoring.

Key responsibilities:
- next.config.mjs: Exposes Supabase env vars to the client, configures image remote patterns.
- vercel.json: Defines output directory and environment flags for dependency resolution.
- middleware.ts: Identifies protected routes and logs access.
- src/supabaseClient.js: Creates Supabase client instance.
- app/api/send-email/route.ts: Validates input, reads recipients or admin email, sends via Gmail SMTP.
- app/api/health/route.ts: Returns health status and timestamp.

**Section sources**
- [next.config.mjs:1-19](file://next.config.mjs#L1-L19)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [app/api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)

## Architecture Overview
The application runs on Vercel’s edge/runtime with serverless functions for API routes. Client pages request data from Supabase directly using the anon key. Sensitive operations like sending emails run in server routes that read Gmail credentials from environment variables.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vercel as "Vercel Edge/Runtime"
participant NextJS as "Next.js App"
participant API as "API Routes"
participant Supa as "Supabase"
participant Mail as "Gmail SMTP"
Browser->>Vercel : HTTPS Request
Vercel->>NextJS : Route to page/server action
NextJS->>Supa : Read/write data (anon key)
Note over NextJS,Supa : Public client calls use NEXT_PUBLIC_SUPABASE_*
Browser->>Vercel : POST /api/send-email
Vercel->>API : Execute server route
API->>API : Validate payload and env
API->>Supa : Fetch admin email (optional)
API->>Mail : Send email via SMTP
API-->>Browser : JSON response
```

**Diagram sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [app/api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)

## Detailed Component Analysis

### Build Configuration and Optimization
- Next.js version: 16.1.0.
- Scripts: dev, build, start, lint.
- Output directory: .next configured in vercel.json.
- Image optimization: Remote patterns allow localhost; extend to include Supabase storage hostnames if needed.
- TypeScript: Strict mode enabled; incremental builds enabled.

Recommendations:
- Keep reactStrictMode enabled.
- Add image remotePatterns for Supabase storage domains to enable optimized delivery.
- Use Next.js built-in caching headers where appropriate.

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)
- [next.config.mjs:1-19](file://next.config.mjs#L1-L19)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)

### Environment Variables Management
- Client-visible variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY.
- Server-only variables: GMAIL_USER, GMAIL_APP_PASSWORD.
- .env files are gitignored; do not commit secrets.

Production steps:
- Configure all required variables in Vercel project settings for Production, Preview, and Development environments.
- Rotate credentials regularly and avoid sharing them outside secure channels.

**Section sources**
- [next.config.mjs:1-19](file://next.config.mjs#L1-L19)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [.gitignore:1-49](file://.gitignore#L1-L49)

### Vercel Deployment Pipeline
- Build command: Standard npm workflow; peer dependency conflicts handled via legacy-peer-deps flag.
- GitHub integration: Silent mode enabled.
- Output directory: .next.

Deployment flow:
1. Push to Git triggers Vercel build.
2. Install dependencies with legacy-peer-deps.
3. Run Next.js build.
4. Deploy static assets and serverless functions to Vercel’s global CDN.

Custom domain and SSL:
- Add your custom domain in Vercel dashboard; automatic SSL provisioning is enabled.
- Verify DNS records as instructed by Vercel.

**Section sources**
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [FINAL_DEPLOYMENT_READY.md:1-413](file://FINAL_DEPLOYMENT_READY.md#L1-L413)
- [VERCEL_DEPLOYMENT_FIX.md:1-263](file://VERCEL_DEPLOYMENT_FIX.md#L1-L263)
- [COMPLETE_DEPLOYMENT_FIX.md:1-365](file://COMPLETE_DEPLOYMENT_FIX.md#L1-L365)

### Database Connection Configuration (Supabase)
- The Supabase client is created using NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
- Ensure these variables point to the correct production Supabase project.
- For server-side operations requiring higher privileges, consider using a service role key stored securely in server-only environment variables and never expose it to the client.

Backup and disaster recovery:
- Use Supabase Dashboard to schedule automated backups.
- Export critical tables periodically and store securely off-platform.
- Define RPO/RTO targets and test restore procedures regularly.

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-19](file://next.config.mjs#L1-L19)

### Email Service Integration
- Server route validates input, checks environment variables, optionally fetches admin email from Supabase, and sends emails via Gmail SMTP.
- If recipients are not provided, the route retrieves adminEmail from jmis_settings table.

Operational notes:
- Ensure GMAIL_USER and GMAIL_APP_PASSWORD are set in Vercel environment variables.
- Monitor send failures and implement retries/backoff for transient errors.

```mermaid
flowchart TD
Start(["POST /api/send-email"]) --> Validate["Validate subject/message"]
Validate --> EnvCheck{"GMAIL_USER/GMAIL_APP_PASSWORD set?"}
EnvCheck --> |No| ErrEnv["Return error: credentials missing"]
EnvCheck --> |Yes| Recipients{"Recipients provided?"}
Recipients --> |Yes| ToAddr["Use provided recipients"]
Recipients --> |No| AdminEmail["Fetch adminEmail from Supabase"]
AdminEmail --> HasAdmin{"Admin email found?"}
HasAdmin --> |No| ErrAdmin["Return error: no recipients"]
HasAdmin --> |Yes| ToAddr
ToAddr --> Send["Send via Gmail SMTP"]
Send --> Success["Return success response"]
ErrEnv --> End(["Exit"])
ErrAdmin --> End
Success --> End
```

**Diagram sources**
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

**Section sources**
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

### Security Hardening and Compliance
- Do not commit secrets; .env* is ignored.
- Restrict access to sensitive routes using middleware and server-side authorization.
- Enforce HTTPS everywhere (automatic on Vercel).
- Apply least privilege for Supabase roles; avoid exposing service role keys.
- For educational data protection:
  - Encrypt sensitive data at rest and in transit.
  - Implement audit logging for administrative actions.
  - Follow FERPA-like principles: minimize data collection, provide consent mechanisms, and support data deletion requests.

**Section sources**
- [.gitignore:1-49](file://.gitignore#L1-L49)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

## Dependency Analysis
The application depends on Next.js 16, React 19, Supabase client libraries, Nodemailer, and UI frameworks. Peer dependency issues are mitigated by legacy-peer-deps during install.

```mermaid
graph LR
Pkg["package.json"] --> Next["next@16.1.0"]
Pkg --> React["react@19.2.3"]
Pkg --> RD["react-dom@19.2.3"]
Pkg --> SB["@supabase/supabase-js"]
Pkg --> AuthUI["@supabase/auth-ui-react"]
Pkg --> Mail["nodemailer"]
Pkg --> Chart["chart.js"]
Pkg --> PDF["jspdf"]
Pkg --> QR["qrcode"]
Pkg --> XLSX["xlsx"]
```

**Diagram sources**
- [package.json:1-56](file://package.json#L1-L56)

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)

## Performance Considerations
- Static assets and images:
  - Configure image remotePatterns for Supabase storage to enable optimization and caching.
  - Prefer lazy loading for heavy components and defer non-critical scripts.
- Serverless functions:
  - Minimize cold starts by keeping payloads small and avoiding heavy initialization in hot paths.
  - Cache frequently accessed data at the edge or within function memory when safe.
- Monitoring:
  - Use Vercel Analytics and Web Vitals to track performance.
  - Instrument API routes with timing metrics and structured logs.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Build fails due to module resolution:
  - Ensure next.config.mjs and postcss configs are present and compatible.
  - Use standard npm commands; verify legacy-peer-deps flag if needed.
- Environment variables not working:
  - Confirm variables are set in Vercel for the correct environment.
  - Frontend variables must be prefixed with NEXT_PUBLIC_.
- Email sending fails:
  - Verify GMAIL_USER and GMAIL_APP_PASSWORD are set.
  - Check Supabase jmis_settings.adminEmail if relying on fallback recipient.
- Health check:
  - Call GET /api/health to confirm runtime availability.

Operational tips:
- Review Vercel build logs for detailed stack traces.
- Redeploy after updating environment variables.
- Rotate compromised credentials immediately and clean repository history if necessary.

**Section sources**
- [VERCEL_DEPLOYMENT_FIX.md:1-263](file://VERCEL_DEPLOYMENT_FIX.md#L1-L263)
- [COMPLETE_DEPLOYMENT_FIX.md:1-365](file://COMPLETE_DEPLOYMENT_FIX.md#L1-L365)
- [app/api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

## Conclusion
The JMI School Management System is configured for reliable deployment on Vercel with Next.js 16 and Supabase. By following the environment variable guidelines, optimizing images and assets, securing credentials, and implementing robust monitoring and backup strategies, the platform can operate securely and performantly in production. Regular audits, credential rotation, and adherence to educational data protection standards will ensure long-term reliability and compliance.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables Reference
- NEXT_PUBLIC_SUPABASE_URL: Supabase project URL.
- NEXT_PUBLIC_SUPABASE_ANON_KEY: Public anon key for client access.
- GMAIL_USER: Sender email address.
- GMAIL_APP_PASSWORD: Gmail app password for SMTP.

Set these in Vercel project settings for Production, Preview, and Development as applicable.

**Section sources**
- [next.config.mjs:1-19](file://next.config.mjs#L1-L19)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)