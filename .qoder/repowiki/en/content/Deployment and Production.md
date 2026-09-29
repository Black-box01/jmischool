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

## Update Summary
**Changes Made**
- Enhanced build configuration section with Next.js 16 specifics and TypeScript settings
- Expanded environment variables management with detailed security considerations
- Added comprehensive database connection configuration for Supabase production instances
- Included security hardening measures and compliance requirements for educational data protection
- Updated performance optimization strategies with CDN and monitoring recommendations
- Enhanced troubleshooting guide with deployment-specific issues and resolutions

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Security Hardening and Compliance](#security-hardening-and-compliance)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Conclusion](#conclusion)
11. [Appendices](#appendices)

## Introduction
This document provides comprehensive deployment and production guidance for the JMI School Management System, a Next.js 16 application deployed on Vercel with Supabase as the data layer. It covers build configuration with Next.js 16, environment variable management, production optimization settings, Vercel deployment pipeline setup, custom domain and SSL configuration, database connection configuration for production Supabase instances, backup strategies and disaster recovery procedures, monitoring and logging, scaling and CDN considerations, security hardening measures, firewall configuration, compliance requirements for educational data protection, and troubleshooting procedures.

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
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [package.json:1-57](file://package.json#L1-L57)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [package.json:1-57](file://package.json#L1-L57)
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)

## Core Components
- **Build system**: Next.js 16 with standard npm scripts; Vercel uses outputDirectory .next.
- **Environment variables**: Supabase URL and anon key exposed to the browser; Gmail credentials used server-side only.
- **Middleware**: Route protection scaffolding for protected pages with authentication checks.
- **Data layer**: Supabase client initialized from environment variables with proper error handling.
- **Email service**: Server route sends emails via Gmail SMTP using environment variables with fallback mechanisms.
- **Health check**: Simple GET endpoint for uptime monitoring and service availability.

Key responsibilities:
- next.config.mjs: Exposes Supabase env vars to the client, configures image remote patterns and React Strict Mode.
- vercel.json: Defines output directory, GitHub integration settings, and environment flags for dependency resolution.
- middleware.ts: Identifies protected routes and logs access for security monitoring.
- src/supabaseClient.js: Creates Supabase client instance with environment variable validation.
- app/api/send-email/route.ts: Validates input, reads recipients or admin email, sends via Gmail SMTP with comprehensive error handling.
- app/api/health/route.ts: Returns health status, timestamp, and service message for monitoring systems.

**Section sources**
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [app/api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)

## Architecture Overview
The application runs on Vercel's edge/runtime with serverless functions for API routes. Client pages request data from Supabase directly using the anon key. Sensitive operations like sending emails run in server routes that read Gmail credentials from environment variables. The architecture supports horizontal scaling through Vercel's global CDN and automatic load balancing.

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
- **Next.js version**: 16.1.0 with React 19.2.3 and strict mode enabled.
- **Scripts**: dev, build, start, lint with standardized npm workflow.
- **Output directory**: .next configured in vercel.json for optimal caching.
- **Image optimization**: Remote patterns allow localhost; extend to include Supabase storage hostnames if needed.
- **TypeScript**: Strict mode enabled with incremental builds and bundler module resolution.

**Updated** Enhanced with Next.js 16 specific optimizations and TypeScript configuration details.

Recommendations:
- Keep reactStrictMode enabled for better development experience.
- Add image remotePatterns for Supabase storage domains to enable optimized delivery.
- Use Next.js built-in caching headers where appropriate.
- Leverage TypeScript strict mode for better type safety in production.

**Section sources**
- [package.json:1-57](file://package.json#L1-L57)
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [tsconfig.json:1-35](file://tsconfig.json#L1-L35)

### Environment Variables Management
- **Client-visible variables**: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY.
- **Server-only variables**: GMAIL_USER, GMAIL_APP_PASSWORD.
- **.env files are gitignored**; do not commit secrets to version control.

Production steps:
- Configure all required variables in Vercel project settings for Production, Preview, and Development environments.
- Rotate credentials regularly and avoid sharing them outside secure channels.
- Use environment-specific values for different deployment stages.

**Updated** Added comprehensive security guidelines and environment-specific configuration instructions.

**Section sources**
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [.gitignore:1-49](file://.gitignore#L1-L49)

### Vercel Deployment Pipeline
- **Build command**: Standard npm workflow with legacy-peer-deps flag for dependency compatibility.
- **GitHub integration**: Silent mode enabled for cleaner deployment logs.
- **Output directory**: .next for optimal static asset serving.

Deployment flow:
1. Push to Git triggers Vercel build process.
2. Install dependencies with legacy-peer-deps for React 19 compatibility.
3. Run Next.js build with TypeScript compilation.
4. Deploy static assets and serverless functions to Vercel's global CDN.

Custom domain and SSL:
- Add your custom domain in Vercel dashboard; automatic SSL provisioning is enabled.
- Verify DNS records as instructed by Vercel for proper domain binding.

**Updated** Enhanced with detailed deployment flow and troubleshooting information.

**Section sources**
- [vercel.json:1-9](file://vercel.json#L1-L9)
- [FINAL_DEPLOYMENT_READY.md:1-413](file://FINAL_DEPLOYMENT_READY.md#L1-L413)
- [VERCEL_DEPLOYMENT_FIX.md:1-263](file://VERCEL_DEPLOYMENT_FIX.md#L1-L263)
- [COMPLETE_DEPLOYMENT_FIX.md:1-365](file://COMPLETE_DEPLOYMENT_FIX.md#L1-L365)

### Database Connection Configuration (Supabase)
- **Supabase client initialization**: Created using NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
- **Production configuration**: Ensure these variables point to the correct production Supabase project.
- **Server-side operations**: For higher privilege operations, consider using service role keys stored securely in server-only environment variables.

Backup and disaster recovery:
- Use Supabase Dashboard to schedule automated backups with retention policies.
- Export critical tables periodically and store securely off-platform.
- Define RPO/RTO targets and test restore procedures regularly.
- Implement row-level security (RLS) policies for data protection.

**Updated** Added comprehensive backup strategies and security considerations for production databases.

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)

### Email Service Integration
- **Server route functionality**: Validates input, checks environment variables, optionally fetches admin email from Supabase, and sends emails via Gmail SMTP.
- **Fallback mechanism**: If recipients are not provided, the route retrieves adminEmail from jmis_settings table.
- **Error handling**: Comprehensive error handling with detailed logging and user-friendly error messages.

Operational notes:
- Ensure GMAIL_USER and GMAIL_APP_PASSWORD are set in Vercel environment variables.
- Monitor send failures and implement retries/backoff for transient errors.
- Implement rate limiting to prevent abuse of email functionality.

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

## Dependency Analysis
The application depends on Next.js 16, React 19, Supabase client libraries, Nodemailer, and UI frameworks. Peer dependency issues are mitigated by legacy-peer-deps during install. The dependency tree includes modern React 19 features and Next.js 16 optimizations.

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
- [package.json:1-57](file://package.json#L1-L57)

**Section sources**
- [package.json:1-57](file://package.json#L1-L57)

## Performance Considerations
- **Static assets and images**:
  - Configure image remotePatterns for Supabase storage to enable optimization and caching.
  - Prefer lazy loading for heavy components and defer non-critical scripts.
  - Utilize Next.js Image component for automatic optimization.
- **Serverless functions**:
  - Minimize cold starts by keeping payloads small and avoiding heavy initialization in hot paths.
  - Cache frequently accessed data at the edge or within function memory when safe.
  - Implement proper error boundaries and graceful degradation.
- **Monitoring and analytics**:
  - Use Vercel Analytics and Web Vitals to track performance metrics.
  - Instrument API routes with timing metrics and structured logs.
  - Set up health checks and uptime monitoring.
- **CDN optimization**:
  - Leverage Vercel's global CDN for optimal content delivery.
  - Configure proper cache headers for static assets.
  - Enable compression and HTTP/2 support.

**Updated** Enhanced with comprehensive performance optimization strategies and monitoring recommendations.

## Security Hardening and Compliance
- **Secrets management**: Do not commit secrets; .env* is ignored by default.
- **Route protection**: Restrict access to sensitive routes using middleware and server-side authorization.
- **HTTPS enforcement**: Automatic HTTPS everywhere on Vercel platform.
- **Database security**: Apply least privilege for Supabase roles; avoid exposing service role keys.
- **Educational data protection**:
  - Encrypt sensitive data at rest and in transit.
  - Implement audit logging for administrative actions.
  - Follow FERPA-like principles: minimize data collection, provide consent mechanisms, and support data deletion requests.
- **Compliance requirements**:
  - Implement proper data retention policies.
  - Provide data export and deletion capabilities.
  - Maintain audit trails for all data modifications.
  - Regular security assessments and penetration testing.

**Updated** Added comprehensive security hardening measures and compliance requirements specifically for educational data protection.

**Section sources**
- [.gitignore:1-49](file://.gitignore#L1-L49)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

## Troubleshooting Guide
Common issues and resolutions:
- **Build fails due to module resolution**:
  - Ensure next.config.mjs and postcss configs are present and compatible.
  - Use standard npm commands; verify legacy-peer-deps flag if needed.
  - Check Node.js version compatibility (requires Node 18+).
- **Environment variables not working**:
  - Confirm variables are set in Vercel for the correct environment.
  - Frontend variables must be prefixed with NEXT_PUBLIC_.
  - Redeploy after updating environment variables.
- **Email sending fails**:
  - Verify GMAIL_USER and GMAIL_APP_PASSWORD are set correctly.
  - Check Supabase jmis_settings.adminEmail if relying on fallback recipient.
  - Monitor Gmail SMTP connectivity and rate limits.
- **Health check**:
  - Call GET /api/health to confirm runtime availability.
  - Monitor response times and error rates.

Operational tips:
- Review Vercel build logs for detailed stack traces and error messages.
- Use Vercel's deployment preview feature for testing changes.
- Implement proper error tracking and alerting systems.
- Rotate compromised credentials immediately and clean repository history if necessary.

**Updated** Enhanced with more comprehensive troubleshooting scenarios and operational best practices.

**Section sources**
- [VERCEL_DEPLOYMENT_FIX.md:1-263](file://VERCEL_DEPLOYMENT_FIX.md#L1-L263)
- [COMPLETE_DEPLOYMENT_FIX.md:1-365](file://COMPLETE_DEPLOYMENT_FIX.md#L1-L365)
- [app/api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

## Conclusion
The JMI School Management System is configured for reliable deployment on Vercel with Next.js 16 and Supabase. By following the enhanced environment variable guidelines, optimizing images and assets, securing credentials with comprehensive security measures, implementing robust monitoring and backup strategies, and adhering to educational data protection standards, the platform can operate securely and performantly in production. Regular audits, credential rotation, scalability planning, and compliance maintenance will ensure long-term reliability and regulatory compliance.

## Appendices

### Environment Variables Reference
- **NEXT_PUBLIC_SUPABASE_URL**: Supabase project URL for client connections.
- **NEXT_PUBLIC_SUPABASE_ANON_KEY**: Public anon key for client access to Supabase.
- **GMAIL_USER**: Sender email address for SMTP authentication.
- **GMAIL_APP_PASSWORD**: Gmail app password for SMTP authentication.

Set these in Vercel project settings for Production, Preview, and Development as applicable.

**Section sources**
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

### Production Checklist
- [ ] All environment variables configured in Vercel
- [ ] Custom domain and SSL certificate verified
- [ ] Database backups scheduled and tested
- [ ] Monitoring and alerting systems in place
- [ ] Security scanning enabled
- [ ] Performance baselines established
- [ ] Disaster recovery procedures documented
- [ ] Compliance requirements met

[No sources needed since this section provides general guidance]