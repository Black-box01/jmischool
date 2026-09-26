# System Data Models

<cite>
**Referenced Files in This Document**
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [auditLog.js](file://src/api/auditLog.js)
- [AuditLogs.jsx](file://src/pages_components/AuditLogs.jsx)
- [page.jsx](file://app/auditlogs/page.jsx)
- [email_notification_setup.sql](file://src/api/email_notification_setup.sql)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [route.ts](file://app/api/send-email/route.ts)
- [jmis_chat_setup.sql](file://src/api/jmis_chat_setup.sql)
- [chatApi.js](file://src/utils/chatApi.js)
- [Setting.jsx](file://src/pages_components/Setting.jsx)
- [Contact.jsx](file://src/components/Contact.jsx)
- [platform_staff_management_setup.sql](file://src/api/platform_staff_management_setup.sql)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [route.ts](file://app/api/health/route.ts)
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
This document describes the system-level data models and their usage for audit logs, email notifications, chat messages, and application settings. It explains how administrative actions are tracked, how email recipients are configured and sent, how parent-school chat is modeled, and where system configuration is stored. It also provides guidance on audit trail requirements, retention considerations, compliance monitoring, privacy and security logging, and operational health checks.

## Project Structure
The relevant data model definitions and runtime components are distributed across SQL setup scripts, server API routes, and client-side pages:

- Audit logs: table definition and indexes in a setup script; fire-and-forget logger utility; admin UI for querying and filtering.
- Email notifications: settings-based recipient configuration; service layer to resolve recipients; Next.js API route to send via Gmail SMTP.
- Chat: conversation and message tables with indices; shared API for conversation lifecycle and messaging.
- Settings: general application settings persisted in a settings table; additional columns added by migrations.

```mermaid
graph TB
subgraph "Database"
A["jmis_auditlogs"]
B["jmis_settings"]
C["jmis_chat_conversations"]
D["jmis_chat_messages"]
end
subgraph "Server"
E["Next.js /api/send-email"]
F["Email Notification Service"]
end
subgraph "Client"
G["Audit Logs Page"]
H["Settings Page"]
I["Chat API (shared)"]
end
G --> A
H --> B
I --> C
I --> D
F --> B
F --> E
```

**Diagram sources**
- [feature_expansion_setup.sql:70-86](file://src/api/feature_expansion_setup.sql#L70-L86)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [jmis_chat_setup.sql:32-72](file://src/api/jmis_chat_setup.sql#L32-L72)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)
- [chatApi.js:29-122](file://src/utils/chatApi.js#L29-L122)

**Section sources**
- [feature_expansion_setup.sql:70-86](file://src/api/feature_expansion_setup.sql#L70-L86)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [jmis_chat_setup.sql:32-72](file://src/api/jmis_chat_setup.sql#L32-L72)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)
- [chatApi.js:29-122](file://src/utils/chatApi.js#L29-L122)

## Core Components
- Audit logs: immutable record of administrative and teacher actions with actor identity, action type, target table, optional record identifier, and JSONB details snapshot.
- Email notifications: recipient resolution from settings plus environment-driven SMTP delivery through a Next.js API route.
- Chat: two-table design separating conversations (threads) from messages, with soft deletes and attachment metadata.
- Settings: central configuration store including session metadata, communication recipients, and optional history tracking.

**Section sources**
- [feature_expansion_setup.sql:70-86](file://src/api/feature_expansion_setup.sql#L70-L86)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [jmis_chat_setup.sql:32-72](file://src/api/jmis_chat_setup.sql#L32-L72)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)

## Architecture Overview
The system uses Supabase as the data store and Next.js serverless functions for outbound email. The audit log writer is intentionally non-blocking so that failures do not impact user flows. Email recipients are resolved from settings, and the actual SMTP transport is handled by the Next.js API route using Gmail credentials from environment variables.

```mermaid
sequenceDiagram
participant AdminUI as "Admin UI"
participant Logger as "logAction()"
participant DB as "Supabase jmis_auditlogs"
participant Client as "Client App"
participant Service as "emailNotificationService.js"
participant API as "/api/send-email"
participant SMTP as "Gmail SMTP"
AdminUI->>Logger : Log action (fire-and-forget)
Logger->>DB : INSERT audit entry
Note over Logger,DB : Non-blocking; errors logged only
Client->>Service : sendEmailNotification(subject, message)
Service->>DB : Read jmis_settings (adminEmail, additionalEmails)
Service->>API : POST {subject, message, recipients}
API->>SMTP : Send via nodemailer
SMTP-->>API : messageId
API-->>Service : {success, messageId}
Service-->>Client : Result
```

**Diagram sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [feature_expansion_setup.sql:70-86](file://src/api/feature_expansion_setup.sql#L70-L86)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)

## Detailed Component Analysis

### Audit Logs Model and Usage
- Purpose: Track administrative and teacher actions with actor identity, action classification, target table, optional record ID, and a JSONB details payload.
- Key fields:
  - id: auto-increment primary key
  - email: actor email
  - role: actor role (e.g., admin, teacher, staff)
  - action: action code (e.g., student_add, result_update, settings_save)
  - target_table: affected table name
  - record_id: stringified identifier of the affected row
  - details: JSONB snapshot (before/after)
  - created_at: timestamp
- Indexes: created_at, email, action for efficient filtering and time-range queries.
- Logging behavior: Fire-and-forget insert; developer emails are excluded; failures are logged but never thrown into user flows.

```mermaid
classDiagram
class AuditLog {
+bigint id
+text email
+text role
+text action
+text target_table
+text record_id
+jsonb details
+timestamptz created_at
}
```

**Diagram sources**
- [feature_expansion_setup.sql:70-86](file://src/api/feature_expansion_setup.sql#L70-L86)

Operational notes:
- The admin page supports filtering by email, staff, action, target table, and date range, with pagination.
- Details are expandable per row for inspection.

**Section sources**
- [feature_expansion_setup.sql:70-86](file://src/api/feature_expansion_setup.sql#L70-L86)
- [auditLog.js:1-42](file://src/api/auditLog.js#L1-L42)
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)
- [page.jsx:1-24](file://app/auditlogs/page.jsx#L1-L24)

### Email Notifications Model and Flow
- Recipient configuration:
  - Primary recipient: adminEmail column in jmis_settings.
  - Additional recipients: additionalEmails column (comma-separated list).
- Resolution logic:
  - Service reads settings and builds an array of recipients.
  - If none configured, it returns an error indicating missing configuration.
- Delivery:
  - Client calls the Next.js API route with subject, message, and optional recipients.
  - Route validates environment variables (GMAIL_USER, GMAIL_APP_PASSWORD), resolves recipients, and sends via nodemailer.

```mermaid
flowchart TD
Start(["sendEmailNotification"]) --> ReadSettings["Read jmis_settings<br/>adminEmail, additionalEmails"]
ReadSettings --> HasRecipients{"Recipients found?"}
HasRecipients --> |No| ErrorNoRecipients["Return error: no recipients configured"]
HasRecipients --> |Yes| BuildArray["Build recipient array"]
BuildArray --> CallAPI["POST /api/send-email"]
CallAPI --> ValidateEnv{"GMAIL_USER & GMAIL_APP_PASSWORD set?"}
ValidateEnv --> |No| ErrorEnv["Return error: credentials not configured"]
ValidateEnv --> |Yes| SendMail["Send via Gmail SMTP"]
SendMail --> Success["Return messageId"]
```

**Diagram sources**
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)

Notes:
- The settings page writes general settings and triggers an audit entry for settings_save.
- Contact form and other UI components read from jmis_settings to render content.

**Section sources**
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)
- [Contact.jsx:1-38](file://src/components/Contact.jsx#L1-L38)

### Chat Messages and Conversations Model
- Conversations:
  - Unique pair_key derived from student and school-side participant identifiers.
  - Stores snapshots of student_name and student_class for display.
  - Supports both teacher-specific and general admin threads.
- Messages:
  - Belong to a conversation via foreign key.
  - Include sender side, sender key/name, body, optional attachments metadata, reply-to reference, edit timestamp, and soft delete flag.
- Indices:
  - Optimized for listing messages within a conversation and for browsing conversations by student or teacher.

```mermaid
erDiagram
JMIS_CHAT_CONVERSATIONS {
uuid id PK
text pair_key UK
text student_id
text student_name
text student_class
text school_type
text teacher_staff_id
text school_label
timestamptz created_at
timestamptz updated_at
}
JMIS_CHAT_MESSAGES {
uuid id PK
uuid conversation_id FK
text sender_side
text sender_key
text sender_name
text body
text attachment_url
text attachment_name
text attachment_mime
bigint attachment_size
uuid reply_to_id FK
timestamptz edited_at
boolean deleted
timestamptz created_at
}
JMIS_CHAT_CONVERSONS ||--o{ JMIS_CHAT_MESSAGES : "has many"
```

**Diagram sources**
- [jmis_chat_setup.sql:32-72](file://src/api/jmis_chat_setup.sql#L32-L72)

Shared API operations:
- Open or fetch conversation by pair_key.
- List conversations with filters.
- Get messages ordered by creation time.
- Send message with optional attachment metadata.
- Edit or soft-delete messages.

**Section sources**
- [jmis_chat_setup.sql:32-72](file://src/api/jmis_chat_setup.sql#L32-L72)
- [chatApi.js:29-122](file://src/utils/chatApi.js#L29-L122)

### Application Settings and Session Tracking
- General settings:
  - Persisted in jmis_settings; includes fields such as session, term, contact content, hero/facilities/gallery/testimonial content, adminEmail, cbtPassword, and fee toggles.
  - The settings page updates these values and records an audit entry for settings_save.
- Additional columns:
  - additionalEmails: comma-separated list of extra notification recipients.
  - session_history: JSONB array for optional session history bookkeeping.
- Staff and student portal linkage:
  - Staff directory and assignments support roles, subjects, departments, and profile pictures.
  - Student portal adds auth_user_id, portal_status, email, address, and first_login flags.

```mermaid
flowchart TD
SaveSettings["User saves settings"] --> Upsert["Upsert jmis_settings"]
Upsert --> AuditSave["logAction(settings_save)"]
AuditSave --> Done["Success feedback"]
```

**Diagram sources**
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)
- [feature_expansion_setup.sql:103-106](file://src/api/feature_expansion_setup.sql#L103-L106)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [platform_staff_management_setup.sql:1-94](file://src/api/platform_staff_management_setup.sql#L1-L94)
- [platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)

## Dependency Analysis
- Audit logging depends on:
  - Database schema: jmis_auditlogs table and indexes.
  - Client-side logger utility that excludes developer accounts and performs non-blocking inserts.
  - Admin UI for querying and filtering logs.
- Email notifications depend on:
  - jmis_settings for recipients.
  - Environment variables for SMTP credentials.
  - Next.js API route for sending mail.
- Chat depends on:
  - Conversation/message tables and indices.
  - Shared API for CRUD operations and attachment metadata handling.
- Settings depend on:
  - jmis_settings table and related columns.
  - Optional extensions like additionalEmails and session_history.

```mermaid
graph LR
Logger["auditLog.js"] --> DB_Audit["jmis_auditlogs"]
AdminPage["AuditLogs.jsx"] --> DB_Audit
EmailSvc["emailNotificationService.js"] --> DB_Settings["jmis_settings"]
EmailSvc --> APIRoute["/api/send-email"]
ChatAPI["chatApi.js"] --> DB_ChatConv["jmis_chat_conversations"]
ChatAPI --> DB_ChatMsg["jmis_chat_messages"]
SettingsPage["Setting.jsx"] --> DB_Settings
```

**Diagram sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [chatApi.js:29-122](file://src/utils/chatApi.js#L29-L122)
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)

**Section sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [chatApi.js:29-122](file://src/utils/chatApi.js#L29-L122)
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)

## Performance Considerations
- Audit logs:
  - Use provided indexes on created_at, email, and action to optimize common filters.
  - Keep details payloads concise to avoid bloating JSONB storage.
- Email notifications:
  - Batch or deduplicate notifications when possible to reduce SMTP load.
  - Ensure environment variables are correctly set to avoid repeated credential validation failures.
- Chat:
  - Rely on indices on conversation_id and updated_at for fast listing.
  - Limit message retrieval size (the API already caps at a reasonable limit).
- Settings:
  - Avoid frequent full-table scans; query single-row settings where appropriate.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Audit logs not appearing:
  - Verify the actor email is not in the developer exclusion list.
  - Confirm the jmis_auditlogs table exists and has required indexes.
  - Check browser/server logs for non-fatal audit errors.
- Emails not sent:
  - Ensure jmis_settings contains adminEmail and/or additionalEmails.
  - Verify environment variables GMAIL_USER and GMAIL_APP_PASSWORD are set.
  - Inspect function logs for “credentials not configured” or “no recipients configured”.
- Chat issues:
  - Confirm conversation pair_key uniqueness and correct student/school identifiers.
  - Check attachment size limits and MIME metadata consistency.
- Settings save failures:
  - Validate that the settings page constructs the expected payload and that the user context is valid.

**Section sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [emailNotificationService.js:41-127](file://src/api/emailNotificationService.js#L41-L127)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [chatApi.js:116-122](file://src/utils/chatApi.js#L116-L122)
- [Setting.jsx:218-280](file://src/pages_components/Setting.jsx#L218-L280)

## Conclusion
The system’s core data models provide robust support for auditability, secure email notifications, structured parent-school communication, and centralized application settings. Audit logs are designed to be resilient and non-disruptive, while email delivery relies on clear configuration in settings and environment variables. Chat is modeled for clarity and performance with dedicated indices. Settings management integrates with audit trails and supports extended features such as additional email recipients and session history. For compliance and privacy, ensure sensitive details in audit entries are minimized, restrict access to audit views, and protect SMTP credentials and database access appropriately. Operational health can be verified via the provided health endpoint.

**Section sources**
- [route.ts:1-9](file://app/api/health/route.ts#L1-L9)