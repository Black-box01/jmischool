# Communication and Notification System

<cite>
**Referenced Files in This Document**
- [route.ts](file://app/api/send-email/route.ts)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [emailClient.js](file://src/api/emailClient.js)
- [emailService.js](file://src/api/emailService.js)
- [emailServiceGmail.js](file://src/api/emailServiceGmail.js)
- [Contact.jsx](file://src/components/Contact.jsx)
- [Enquiries.jsx](file://src/pages_components/Enquiries.jsx)
- [AuditLogs.jsx](file://src/pages_components/AuditLogs.jsx)
- [auditLog.js](file://src/api/auditLog.js)
- [email_notification_setup.sql](file://src/api/email_notification_setup.sql)
- [platform_website_enquiries_setup.sql](file://src/api/platform_website_enquiries_setup.sql)
- [package.json](file://package.json)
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
This document explains the communication and notification system used by the school platform. It covers:
- Email service configuration and delivery via Gmail SMTP
- Client-side email sending through EmailJS for public contact forms
- Inquiry management for parent-school communication with status tracking, follow-up notes, and reply workflows
- Audit logging for compliance tracking and user activity monitoring
- Reliability, error handling, retry strategies, and spam prevention recommendations

The goal is to make the system understandable for administrators while providing technical depth for customization.

## Project Structure
The communication and notification features span server routes, client utilities, UI pages, database migrations, and third-party integrations:
- Server route for Gmail-based email delivery
- Client-side utility and service for notifications
- Public website contact form using EmailJS
- Admin inquiry management page with audit logging
- Database setup scripts for settings and enquiries

```mermaid
graph TB
subgraph "Frontend"
Contact["Contact.jsx<br/>EmailJS"]
EnqUI["Enquiries.jsx<br/>Admin UI"]
AuditUI["AuditLogs.jsx<br/>Audit Viewer"]
end
subgraph "Next.js API Routes"
SendEmail["app/api/send-email/route.ts<br/>Gmail SMTP"]
end
subgraph "Utilities"
NotifSvc["emailNotificationService.js<br/>Recipient resolution"]
EmailClient["emailClient.js<br/>Compatibility shim"]
AuditLib["auditLog.js<br/>Fire-and-forget logger"]
end
subgraph "Database (Supabase)"
Settings["jmis_settings<br/>adminEmail, additionalEmails"]
Enquiries["jmis_enquiries<br/>pipeline & notes"]
Logs["jmis_auditlogs<br/>compliance trail"]
end
Contact --> SendEmail
EnqUI --> SendEmail
EnqUI --> AuditLib
AuditUI --> Logs
NotifSvc --> SendEmail
EmailClient -.-> SendEmail
SendEmail --> Settings
EnqUI --> Enquiries
```

**Diagram sources**
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [Enquiries.jsx:187-224](file://src/pages_components/Enquiries.jsx#L187-L224)
- [AuditLogs.jsx:57-86](file://src/pages_components/AuditLogs.jsx#L57-L86)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [emailClient.js:52-59](file://src/api/emailClient.js#L52-L59)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [platform_website_enquiries_setup.sql:14-32](file://src/api/platform_website_enquiries_setup.sql#L14-L32)

**Section sources**
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [emailClient.js:1-102](file://src/api/emailClient.js#L1-L102)
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [Enquiries.jsx:1-504](file://src/pages_components/Enquiries.jsx#L1-L504)
- [AuditLogs.jsx:1-181](file://src/pages_components/AuditLogs.jsx#L1-L181)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)
- [platform_website_enquiries_setup.sql:1-85](file://src/api/platform_website_enquiries_setup.sql#L1-L85)

## Core Components
- Gmail SMTP email route: Validates input, resolves recipients from request or settings, sends via nodemailer, returns message ID.
- Email notification service: Resolves admin and additional recipients from settings, calls the email API.
- Email client compatibility shim: Provides a stable interface; currently disabled for deployment.
- EmailJS contact form: Sends messages directly from the browser using EmailJS templates.
- Inquiry management: Tracks enquiries, statuses, follow-ups, and replies; integrates with audit logs.
- Audit logging: Fire-and-forget logging of actions with filtering and pagination.

**Section sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:24-121](file://src/api/emailNotificationService.js#L24-L121)
- [emailClient.js:52-59](file://src/api/emailClient.js#L52-L59)
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [Enquiries.jsx:130-224](file://src/pages_components/Enquiries.jsx#L130-L224)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Architecture Overview
The system supports two primary email channels:
- Server-side Gmail SMTP via Next.js API route for internal/admin communications
- Client-side EmailJS for public-facing contact forms

```mermaid
sequenceDiagram
participant Parent as "Parent Website"
participant ContactUI as "Contact.jsx"
participant EmailJS as "EmailJS Service"
participant AdminUI as "Enquiries.jsx"
participant API as "send-email/route.ts"
participant SMTP as "Gmail SMTP"
participant DB as "Supabase"
Note over Parent,EmailJS : Public contact form uses EmailJS
Parent->>ContactUI : Submit contact form
ContactUI->>EmailJS : send(serviceId, templateId, params, publicKey)
EmailJS-->>ContactUI : success/error
Note over AdminUI,SMTP : Admin replies use Gmail SMTP via API
AdminUI->>API : POST {subject, message, recipients}
API->>DB : getAdminEmail() if needed
DB-->>API : adminEmail
API->>SMTP : sendMail(mailOptions)
SMTP-->>API : messageId
API-->>AdminUI : {message, messageId}
```

**Diagram sources**
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [Enquiries.jsx:187-224](file://src/pages_components/Enquiries.jsx#L187-L224)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)

## Detailed Component Analysis

### Email Delivery via Gmail SMTP (Server Route)
Responsibilities:
- Validate incoming payload
- Resolve recipients from request or Supabase settings
- Configure nodemailer transport with Gmail SMTP
- Send email and return message ID
- Provide health check endpoint

Key behaviors:
- Requires environment variables for Gmail credentials
- Supports single string or array of recipients
- Falls back to admin email from settings when not provided
- Returns structured errors on validation or transport failures

```mermaid
flowchart TD
Start(["POST /api/send-email"]) --> Validate["Validate subject/message"]
Validate --> Creds{"GMAIL_USER/GMAIL_APP_PASSWORD set?"}
Creds --> |No| ErrCreds["Return 500: credentials missing"]
Creds --> |Yes| Recipients{"recipients provided?"}
Recipients --> |Yes| BuildOpts["Build mailOptions"]
Recipients --> |No| FetchAdmin["Fetch adminEmail from jmis_settings"]
FetchAdmin --> HasAdmin{"adminEmail found?"}
HasAdmin --> |No| ErrRecip["Return 500: no recipients configured"]
HasAdmin --> |Yes| BuildOpts
BuildOpts --> Send["nodemailer.sendMail()"]
Send --> Success["Return {message, messageId}"]
ErrCreds --> End(["End"])
ErrRecip --> End
Success --> End
```

**Diagram sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)

**Section sources**
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

### Email Notification Service (Recipient Resolution and API Call)
Responsibilities:
- Retrieve admin and additional recipients from settings
- Normalize recipients into an array
- Call the email API with subject, message, and recipients
- Return success/failure with message ID or error details

Configuration:
- Reads adminEmail and additionalEmails from jmis_settings
- Splits comma-separated additional emails and trims whitespace

Error handling:
- Warns when no recipients are configured
- Propagates API errors with details

```mermaid
flowchart TD
A["sendEmailNotification(subject, message, recipients?)"] --> B{"recipients provided?"}
B --> |No| C["getEmailRecipients(supabase)"]
C --> D{"Any recipients?"}
D --> |No| E["Return failure: no recipients configured"]
D --> |Yes| F["Normalize to array"]
B --> |Yes| F
F --> G["fetch('/api/send-email', {subject,message,recipients})"]
G --> H{"response.ok?"}
H --> |Yes| I["Return {success:true, messageId}"]
H --> |No| J["Return {success:false, error, details}"]
```

**Diagram sources**
- [emailNotificationService.js:24-121](file://src/api/emailNotificationService.js#L24-L121)

**Section sources**
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)

### Email Client Compatibility Shim
Purpose:
- Maintain a stable interface for components that expect email functions
- Currently disabled for deployment; returns mock responses

Behavior:
- sendEmailNotification logs inputs and returns a disabled response
- getAdminEmail returns null to indicate disabled state

Use case:
- Allows other modules to call email functions without runtime errors during development or when email is intentionally disabled

**Section sources**
- [emailClient.js:1-102](file://src/api/emailClient.js#L1-L102)

### EmailJS Integration (Public Contact Form)
Responsibilities:
- Collect name, email, and message
- Send via EmailJS SDK using service ID, template ID, and public key
- Display success or error feedback to users

Configuration:
- Hardcoded EmailJS identifiers in the component
- Template parameters include sender name, email, and message

Reliability:
- Handles network and service errors gracefully
- Disables submit button during submission

Spam considerations:
- EmailJS templates can be customized to include CAPTCHA or honeypot fields at the EmailJS level
- Rate limiting should be enforced at the EmailJS dashboard

**Section sources**
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [package.json:15-16](file://package.json#L15-L16)

### Inquiry Management System
Features:
- List, filter, and search enquiries
- Update status (new, in_progress, resolved, closed)
- Set next follow-up date and mark overdue
- Add follow-up notes with timestamp and author
- Reply by email to the parent’s address
- Log all significant actions to audit logs

Data model:
- jmis_enquiries stores enquiry details, status, notes, and scheduling metadata
- Follow-up notes are stored as JSONB array entries

Workflow highlights:
- Status changes and note additions update the record and log the action
- Sending a reply updates the record with a note and may transition status to in_progress

```mermaid
flowchart TD
Open["Open Enquiry Detail"] --> EditStatus["Update status"]
EditStatus --> LogStatus["logAction('enquiry_status')"]
Open --> AddNote["Add follow-up note"]
AddNote --> SaveNotes["Save notes array"]
SaveNotes --> LogNote["logAction('enquiry_note')"]
Open --> Reply["Reply by email"]
Reply --> SendAPI["POST /api/send-email"]
SendAPI --> UpdateAfterReply["Append reply note + update status"]
UpdateAfterReply --> LogReply["logAction('enquiry_reply')"]
```

**Diagram sources**
- [Enquiries.jsx:143-224](file://src/pages_components/Enquiries.jsx#L143-L224)

**Section sources**
- [Enquiries.jsx:1-504](file://src/pages_components/Enquiries.jsx#L1-L504)
- [platform_website_enquiries_setup.sql:14-32](file://src/api/platform_website_enquiries_setup.sql#L14-L32)

### Audit Logging System
Responsibilities:
- Record admin/staff actions with actor email, role, action type, target table, record ID, and details
- Exclude developer accounts from logging
- Fire-and-forget inserts so logging failures do not impact user flows

Viewer:
- Paginated view with filters by email, action, table, and date range
- Expandable row details showing JSONB payload

Usage patterns:
- Enquiry status changes, note additions, and email replies are logged
- Audit logs support drill-down by staff member

```mermaid
classDiagram
class AuditLogger {
+logAction(supabase, entry)
-DEV_EMAILS_EXCLUDED : string[]
}
class AuditViewer {
+load()
+filters(email, action, table, from, to, staff)
}
class AuditRecord {
+id
+email
+role
+action
+target_table
+record_id
+details
+created_at
}
AuditLogger --> AuditRecord : "inserts"
AuditViewer --> AuditRecord : "queries"
```

**Diagram sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [AuditLogs.jsx:57-86](file://src/pages_components/AuditLogs.jsx#L57-L86)

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [AuditLogs.jsx:1-181](file://src/pages_components/AuditLogs.jsx#L1-L181)

## Dependency Analysis
External dependencies relevant to communication:
- nodemailer: Used by the server route to send emails via Gmail SMTP
- @emailjs/browser: Used by the contact form to send emails directly from the browser

```mermaid
graph LR
Package["package.json"] --> Nodemailer["nodemailer"]
Package --> EmailJS["@emailjs/browser"]
Route["send-email/route.ts"] --> Nodemailer
Contact["Contact.jsx"] --> EmailJS
```

**Diagram sources**
- [package.json:15-30](file://package.json#L15-L30)
- [route.ts:1-16](file://app/api/send-email/route.ts#L1-L16)
- [Contact.jsx:4-4](file://src/components/Contact.jsx#L4-L4)

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)

## Performance Considerations
- Prefer server-side email sending for reliability and security; avoid exposing SMTP credentials in the browser.
- Batch notifications where possible to reduce API calls.
- Use recipient arrays to minimize multiple requests.
- Cache frequently accessed settings (e.g., admin email) at the edge or within the function scope to reduce database reads.
- For high-volume scenarios, consider queuing services (e.g., Redis-backed queues) to decouple UI from delivery.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

Common issues and resolutions:
- Missing Gmail credentials: Ensure GMAIL_USER and GMAIL_APP_PASSWORD are set in the deployment environment. The route returns a clear error when they are absent.
- No recipients configured: If recipients are not provided in the request, the route attempts to fetch adminEmail from jmis_settings. Ensure the settings row exists and contains a valid email.
- EmailJS failures: Verify service ID, template ID, and public key in the contact form. Check EmailJS dashboard for template configuration and rate limits.
- Audit logs not appearing: Confirm that the actor email is not excluded (developer emails are intentionally excluded). Also verify that the jmis_auditlogs table exists and is writable.

Operational checks:
- Health check: GET /api/send-email returns a simple status message to confirm the route is running.
- Recipient resolution: Use the notification service logs to verify recipient arrays before sending.

**Section sources**
- [route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)
- [route.ts:73-90](file://app/api/send-email/route.ts#L73-L90)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [auditLog.js:5-8](file://src/api/auditLog.js#L5-L8)

## Conclusion
The communication and notification system combines:
- Secure server-side Gmail SMTP delivery for administrative and parent replies
- Browser-based EmailJS for public contact submissions
- A robust inquiry management workflow with status tracking, follow-up notes, and audit logging
- Clear configuration points for recipients and settings

Administrators should ensure environment variables and database settings are correctly configured, monitor audit logs for compliance, and adopt best practices for reliability and spam prevention.

[No sources needed since this section summarizes without analyzing specific files]