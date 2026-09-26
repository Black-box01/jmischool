# Communication APIs

<cite>
**Referenced Files in This Document**
- [route.ts](file://app/api/send-email/route.ts)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [email_notification_setup.sql](file://src/api/email_notification_setup.sql)
- [README.md](file://README.md)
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
This document describes the communication API for sending emails and notifications, focusing on the POST /api/send-email endpoint. It explains request/response schemas, recipient management, template support, authentication requirements, error handling, configuration options, retry mechanisms, and delivery status tracking. The implementation uses Gmail SMTP via Nodemailer and reads recipients from Supabase settings.

## Project Structure
The email functionality is implemented as a Next.js App Router API route that:
- Accepts JSON payloads with subject, message, and optional recipients
- Validates inputs and environment variables
- Resolves recipients (explicit or from Supabase settings)
- Sends emails using Gmail SMTP
- Returns a standardized response including a message ID

```mermaid
graph TB
Client["Client"] --> API["Next.js API Route<br/>POST /api/send-email"]
API --> Settings["Supabase jmis_settings<br/>(adminEmail, additionalEmails)"]
API --> Transporter["Nodemailer Gmail SMTP"]
Transporter --> Provider["Gmail SMTP Server"]
```

**Diagram sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [email_notification_setup.sql:4-15](file://src/api/email_notification_setup.sql#L4-L15)

**Section sources**
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [README.md:1-37](file://README.md#L1-L37)

## Core Components
- API Route: Handles HTTP requests, validates input, resolves recipients, and sends emails.
- Notification Service: Utility to fetch configured recipients and call the API route.
- Database Schema: Defines where admin and additional email recipients are stored.

Key responsibilities:
- Input validation and error responses
- Recipient resolution from request or database
- Email transport configuration and sending
- Standardized success/error responses

**Section sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:69-121](file://src/api/emailNotificationService.js#L69-L121)
- [email_notification_setup.sql:4-15](file://src/api/email_notification_setup.sql#L4-L15)

## Architecture Overview
The system follows a simple serverless-friendly flow:
- Client calls POST /api/send-email with payload
- Route validates and resolves recipients
- If no explicit recipients, route queries Supabase for admin email
- Email sent via Gmail SMTP
- Response includes messageId for tracking

```mermaid
sequenceDiagram
participant C as "Client"
participant A as "API Route"
participant S as "Supabase"
participant G as "Gmail SMTP"
C->>A : POST /api/send-email {subject,message,recipients?}
A->>A : Validate fields & env
alt recipients provided
A->>G : sendMail({from,to,subject,text})
else no recipients
A->>S : SELECT adminEmail FROM jmis_settings
S-->>A : adminEmail
A->>G : sendMail({from,to,subject,text})
end
G-->>A : info.messageId
A-->>C : {message,messageId}
```

**Diagram sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [email_notification_setup.sql:4-15](file://src/api/email_notification_setup.sql#L4-L15)

## Detailed Component Analysis

### Endpoint: POST /api/send-email
- Purpose: Send an email notification using Gmail SMTP.
- Authentication: None defined in the route; secure by deployment context. Add authorization middleware if needed.
- Rate Limiting: Not implemented in the route; consider adding rate limiting at the platform level.
- Content-Type: application/json

Request schema
- Fields:
  - subject: string (required)
  - message: string (required)
  - recipients: string | string[] (optional)
    - If omitted, the route resolves the admin email from Supabase settings.

Response schema
- Success (200):
  - message: string
  - messageId: string
- Error (400):
  - error: string (e.g., missing required fields)
- Error (500):
  - error: string
  - details?: string (provider or transport errors)

Behavior notes
- Recipients resolution:
  - Explicit recipients: used directly
  - Fallback: fetch adminEmail from jmis_settings
- Transport:
  - Uses Gmail SMTP with host smtp.gmail.com, port 587, TLS
  - Requires environment variables for credentials

Example request
- Minimal:
  - { "subject": "Test", "message": "Hello" }
- With recipients:
  - { "subject": "Alert", "message": "System down", "recipients": ["user@example.com"] }
- Bulk recipients:
  - { "subject": "Report", "message": "Attached", "recipients": ["a@x.com","b@x.com"] }

Example responses
- Success:
  - { "message": "Email sent successfully", "messageId": "<...>" }
- Validation error:
  - { "error": "Missing required fields: subject, message" }
- Configuration error:
  - { "error": "Email service not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD environment variables." }
- No recipients configured:
  - { "error": "No email recipients configured" }

Provider-specific behavior
- Only Gmail SMTP is implemented in this route.
- Other providers (e.g., EmailJS) are not present in the current codebase.

Template support
- The route currently sends plain text only. HTML templates are not supported in this endpoint.

Bulk operations
- Supported by passing an array of recipients in the request body.

Retry mechanism
- Not implemented in the route. Consider implementing retries at the caller or within the route for transient provider errors.

Delivery status tracking
- The response includes messageId, which can be used for logging and correlation.

**Section sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)

### Notification Service: emailNotificationService.js
- Purpose: Helper to send email notifications by calling the API route.
- Recipients resolution:
  - Reads adminEmail and additionalEmails from jmis_settings
  - Merges into a single array
- Calls:
  - POST /api/send-email with { subject, message, recipients }
- Returns:
  - On success: { success: true, messageId }
  - On failure: { success: false, error, details? }

Usage pattern
- Call sendEmailNotification(supabase, subject, message, recipients?)
- If recipients not provided, service fetches configured recipients from database

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:69-121](file://src/api/emailNotificationService.js#L69-L121)

### Database Schema: jmis_settings
- Columns relevant to email:
  - adminEmail: primary recipient
  - additionalEmails: comma-separated list of extra recipients
- Migration script adds additionalEmails column and provides example updates.

Configuration steps
- Run migration to add additionalEmails
- Set adminEmail and additionalEmails values in Supabase

**Section sources**
- [email_notification_setup.sql:4-15](file://src/api/email_notification_setup.sql#L4-L15)

## Dependency Analysis
- API route depends on:
  - Nodemailer for SMTP transport
  - Supabase client to read admin email when recipients are not provided
- Notification service depends on:
  - Supabase client to read configured recipients
  - Fetch to call the internal API route

```mermaid
graph LR
NS["emailNotificationService.js"] --> DB["Supabase jmis_settings"]
NS --> API["/api/send-email"]
API --> SMTP["Gmail SMTP"]
API --> DB
```

**Diagram sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:91-102](file://src/api/emailNotificationService.js#L91-L102)
- [route.ts:23-46](file://app/api/send-email/route.ts#L23-L46)
- [route.ts:94-106](file://app/api/send-email/route.ts#L94-L106)

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:91-102](file://src/api/emailNotificationService.js#L91-L102)
- [route.ts:23-46](file://app/api/send-email/route.ts#L23-L46)
- [route.ts:94-106](file://app/api/send-email/route.ts#L94-L106)

## Performance Considerations
- SMTP connection overhead: Each request creates a new transporter; consider pooling if high throughput is needed.
- Network latency: Supabase lookup occurs only when recipients are not provided; cache recipients in memory if appropriate.
- Payload size: Keep messages concise; large bodies increase transmission time.
- Concurrency: Ensure environment and provider limits are respected to avoid throttling.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing required fields:
  - Ensure subject and message are included in the request body.
- Email service not configured:
  - Set GMAIL_USER and GMAIL_APP_PASSWORD environment variables.
- No recipients configured:
  - Provide recipients in the request or configure adminEmail in jmis_settings.
- SMTP errors:
  - Check network connectivity, credentials, and Gmail app password permissions.
- Delivery failures:
  - Inspect error details returned by the provider and retry with backoff.

Operational tips:
- Log messageId from successful responses for traceability.
- Use the notification service to centralize recipient management and reduce duplication.

**Section sources**
- [route.ts:55-71](file://app/api/send-email/route.ts#L55-L71)
- [route.ts:79-90](file://app/api/send-email/route.ts#L79-L90)
- [route.ts:114-120](file://app/api/send-email/route.ts#L114-L120)
- [emailNotificationService.js:74-82](file://src/api/emailNotificationService.js#L74-L82)

## Conclusion
The POST /api/send-email endpoint provides a straightforward way to send emails via Gmail SMTP with flexible recipient management. It supports bulk recipients and integrates with Supabase for centralized configuration. While it does not implement multiple providers, templates, or built-in retries, it offers a solid foundation that can be extended to meet advanced needs such as templating, multi-provider routing, and robust retry strategies.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Request/Response Reference
- Endpoint: POST /api/send-email
- Headers:
  - Content-Type: application/json
- Request body:
  - subject: string (required)
  - message: string (required)
  - recipients: string | string[] (optional)
- Success response (200):
  - message: string
  - messageId: string
- Error responses:
  - 400: { error: string }
  - 500: { error: string, details?: string }

**Section sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)

### Environment Variables
- GMAIL_USER: Sender email address
- GMAIL_APP_PASSWORD: Gmail app password for SMTP access

**Section sources**
- [route.ts:6-15](file://app/api/send-email/route.ts#L6-L15)
- [route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)

### Recipient Management
- Explicit recipients: pass in request body
- Default recipients: fetched from jmis_settings (adminEmail and additionalEmails)

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [email_notification_setup.sql:4-15](file://src/api/email_notification_setup.sql#L4-L15)

### Example Workflows
- Single recipient:
  - Provide recipients as a string or array with one address
- Bulk recipients:
  - Provide recipients as an array of strings
- Template usage:
  - Not supported in this endpoint; use plain text or extend the route to accept html

[No sources needed since this section provides general guidance]

### Multi-Provider Support
- Current implementation: Gmail SMTP only
- Extensibility:
  - Abstract transport selection based on configuration
  - Add provider-specific modules and fallback logic

[No sources needed since this section provides general guidance]

### Retry and Delivery Tracking
- Retries:
  - Not implemented in the route; add exponential backoff for transient errors
- Delivery tracking:
  - Use messageId from the response for logging and correlation

**Section sources**
- [route.ts:105-113](file://app/api/send-email/route.ts#L105-L113)