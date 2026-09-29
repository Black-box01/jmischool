# Communication and Notification System

<cite>
**Referenced Files in This Document**
- [route.ts](file://app/api/send-email/route.ts)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [emailClient.js](file://src/api/emailClient.js)
- [Contact.jsx](file://src/components/Contact.jsx)
- [Enquiries.jsx](file://src/pages_components/Enquiries.jsx)
- [AuditLogs.jsx](file://src/pages_components/AuditLogs.jsx)
- [auditLog.js](file://src/api/auditLog.js)
- [email_notification_setup.sql](file://src/api/email_notification_setup.sql)
- [platform_website_enquiries_setup.sql](file://src/api/platform_website_enquiries_setup.sql)
- [package.json](file://package.json)
</cite>

## Update Summary
**Changes Made**
- Updated Gmail SMTP configuration with enhanced error handling and recipient resolution
- Enhanced EmailJS integration for public contact forms with improved error handling
- Expanded inquiry management system with comprehensive workflow tracking
- Strengthened audit logging system with developer account exclusions
- Added multi-provider support documentation (Gmail SMTP and EmailJS)
- Improved reliability and error handling across all components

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
This document explains the comprehensive communication and notification system used by the school platform. It covers:
- **Dual email delivery channels**: Server-side Gmail SMTP for administrative communications and client-side EmailJS for public contact forms
- **Enhanced email service configuration** with robust error handling and recipient resolution from Supabase settings
- **Comprehensive inquiry management** for parent-school communication with status tracking, follow-up notes, and reply workflows
- **Advanced audit logging** for compliance tracking, user activity monitoring, and system event recording with developer account exclusions
- **Multi-provider support** ensuring reliability through redundant email delivery mechanisms
- **Enterprise-grade error handling**, retry strategies, and spam prevention recommendations

The goal is to make the system understandable for administrators while providing technical depth for customization and maintenance.

## Project Structure
The communication and notification features span server routes, client utilities, UI pages, database migrations, and third-party integrations:

```mermaid
graph TB
subgraph "Frontend"
Contact["Contact.jsx<br/>EmailJS Integration"]
EnqUI["Enquiries.jsx<br/>Admin Inquiry Management"]
AuditUI["AuditLogs.jsx<br/>Audit Trail Viewer"]
end
subgraph "Next.js API Routes"
SendEmail["app/api/send-email/route.ts<br/>Gmail SMTP Service"]
end
subgraph "Utilities & Services"
NotifSvc["emailNotificationService.js<br/>Recipient Resolution & API Calls"]
EmailClient["emailClient.js<br/>Compatibility Shim"]
AuditLib["auditLog.js<br/>Fire-and-forget Logger"]
end
subgraph "Database (Supabase)"
Settings["jmis_settings<br/>adminEmail, additionalEmails"]
Enquiries["jmis_enquiries<br/>Inquiry Pipeline & Notes"]
Logs["jmis_auditlogs<br/>Compliance Audit Trail"]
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
- **Gmail SMTP email route**: Enhanced validation, dynamic recipient resolution from Supabase settings, comprehensive error handling, and health check endpoint
- **Email notification service**: Advanced recipient resolution supporting admin and additional emails, normalized array processing, and robust API error handling
- **Email client compatibility shim**: Development-friendly mock implementation maintaining API compatibility during deployment
- **EmailJS contact form**: Public-facing form with template-based messaging, error handling, and submission state management
- **Inquiry management system**: Complete pipeline with status tracking, follow-up scheduling, note-taking, and email reply functionality
- **Audit logging system**: Fire-and-forget logging with developer account exclusions, comprehensive filtering, and paginated viewing

**Section sources**
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)
- [emailNotificationService.js:24-121](file://src/api/emailNotificationService.js#L24-L121)
- [emailClient.js:52-59](file://src/api/emailClient.js#L52-L59)
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [Enquiries.jsx:143-224](file://src/pages_components/Enquiries.jsx#L143-L224)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Architecture Overview
The system implements a dual-channel approach for maximum reliability:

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
DB-->>API : adminEmail + additionalEmails
API->>SMTP : sendMail(mailOptions)
SMTP-->>API : messageId
API-->>AdminUI : {message, messageId}
```

**Diagram sources**
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [Enquiries.jsx:187-224](file://src/pages_components/Enquiries.jsx#L187-L224)
- [route.ts:48-121](file://app/api/send-email/route.ts#L48-L121)

## Detailed Component Analysis

### Enhanced Email Delivery via Gmail SMTP (Server Route)
**Updated** - Enhanced with comprehensive error handling and dynamic recipient resolution

Responsibilities:
- Input validation with detailed error messages
- Dynamic recipient resolution from request or Supabase settings
- Gmail SMTP transport configuration with environment variable validation
- Comprehensive error handling and logging
- Health check endpoint for service monitoring

Key behaviors:
- Requires GMAIL_USER and GMAIL_APP_PASSWORD environment variables
- Supports both single string and array of recipients
- Automatic fallback to admin email from jmis_settings when not provided
- Structured error responses with descriptive messages
- Message ID tracking for delivery confirmation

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

### Advanced Email Notification Service (Recipient Resolution and API Call)
**Updated** - Enhanced with multi-recipient support and improved error handling

Responsibilities:
- Retrieve admin and additional recipients from jmis_settings
- Normalize recipients into consistent array format
- Call email API with structured payload
- Comprehensive error handling with detailed logging

Configuration:
- Reads adminEmail and additionalemails from jmis_settings
- Splits comma-separated additional emails with whitespace trimming
- Supports both single and multiple recipient scenarios

Error handling:
- Warning logs when no recipients are configured
- Detailed error propagation with context information
- Graceful degradation when API calls fail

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
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

**Section sources**
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [email_notification_setup.sql:1-24](file://src/api/email_notification_setup.sql#L1-L24)

### Email Client Compatibility Shim
Purpose:
- Maintain stable interface for components expecting email functions
- Provide mock responses during development or when email is disabled
- Ensure application continuity during deployment transitions

Behavior:
- sendEmailNotification returns mock response with disabled status
- getAdminEmail returns null to indicate disabled state
- Maintains API compatibility without actual email functionality

Use case:
- Allows other modules to call email functions without runtime errors
- Facilitates testing and development without external dependencies

**Section sources**
- [emailClient.js:1-102](file://src/api/emailClient.js#L1-L102)

### Enhanced EmailJS Integration (Public Contact Form)
**Updated** - Improved error handling and user experience

Responsibilities:
- Collect and validate contact form data (name, email, message)
- Send via EmailJS SDK using service ID, template ID, and public key
- Display real-time success or error feedback to users
- Manage form submission state and loading indicators

Configuration:
- Hardcoded EmailJS identifiers in component
- Template parameters include sender name, email, and message content
- Direct browser-to-service communication

Reliability:
- Comprehensive error handling for network and service failures
- Submission button state management during async operations
- User-friendly error messages and success confirmations

Spam considerations:
- EmailJS templates can be customized with CAPTCHA or honeypot fields
- Rate limiting enforced at EmailJS dashboard level
- No sensitive data exposure in client-side code

**Section sources**
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [package.json:15-16](file://package.json#L15-L16)

### Comprehensive Inquiry Management System
**Updated** - Enhanced workflow with advanced tracking and audit integration

Features:
- List, filter, and search enquiries with real-time updates
- Status management (new, in_progress, resolved, closed) with visual indicators
- Follow-up date scheduling with overdue detection and alerts
- Detailed note-taking with timestamp and author attribution
- Direct email reply functionality integrated with audit logging
- Role-based access control for admin and developer accounts

Data model:
- jmis_enquiries stores complete enquiry lifecycle data
- JSONB follow_up_notes array for audit trail of all interactions
- Indexed fields for performance optimization

Workflow highlights:
- Status changes trigger audit log entries with before/after snapshots
- Note additions maintain chronological history with actor attribution
- Email replies automatically update status and create audit records
- Overdue follow-ups highlighted for immediate attention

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

### Advanced Audit Logging System
**Updated** - Enhanced with developer account exclusions and comprehensive filtering

Responsibilities:
- Record admin/staff actions with full context metadata
- Exclude developer accounts from audit trails for privacy
- Fire-and-forget inserts ensuring logging failures don't impact user flows
- Comprehensive filtering and pagination for large datasets

Viewer capabilities:
- Paginated view with multiple filter combinations
- Staff drill-down functionality for individual activity tracking
- Expandable row details showing complete JSONB payloads
- Date range filtering for compliance reporting

Usage patterns:
- Enquiry status changes, note additions, and email replies are logged
- Audit logs support drill-down by staff member and action type
- Developer accounts intentionally excluded from tracking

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
- **nodemailer**: Used by the server route to send emails via Gmail SMTP with comprehensive error handling
- **@emailjs/browser**: Used by the contact form to send emails directly from the browser with template support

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
- [package.json:1-57](file://package.json#L1-L57)

## Performance Considerations
- **Dual-channel architecture**: Leverage both server-side and client-side email delivery for optimal reliability
- **Batch notifications**: Use recipient arrays to minimize API calls and reduce server load
- **Efficient recipient resolution**: Cache frequently accessed settings (admin email) within function scope
- **Asynchronous operations**: Implement fire-and-forget logging to prevent blocking user interactions
- **Database indexing**: Utilize proper indexing on frequently queried fields (status, email, created_at)
- **Connection pooling**: Reuse nodemailer transports where possible to reduce connection overhead
- **Rate limiting**: Implement rate limiting at both EmailJS and SMTP levels to prevent abuse

## Troubleshooting Guide

Common issues and resolutions:
- **Missing Gmail credentials**: Ensure GMAIL_USER and GMAIL_APP_PASSWORD are set in deployment environment. The route provides clear error messages when credentials are absent.
- **No recipients configured**: If recipients aren't provided in requests, the route attempts to fetch adminEmail from jmis_settings. Verify the settings row exists with valid email addresses.
- **EmailJS failures**: Verify service ID, template ID, and public key in contact form configuration. Check EmailJS dashboard for template setup and rate limits.
- **Audit logs not appearing**: Confirm that actor email isn't excluded (developer emails are intentionally excluded). Verify jmis_auditlogs table exists and is writable.
- **Inquiry management errors**: Ensure platform_website_enquiries_setup.sql has been executed to create required tables and indexes.

Operational checks:
- **Health verification**: GET /api/send-email returns status message to confirm route availability
- **Recipient resolution monitoring**: Use notification service logs to verify recipient arrays before sending
- **Email delivery tracking**: Monitor message IDs returned by SMTP for delivery confirmation
- **Audit trail integrity**: Regularly review audit logs for compliance and security monitoring

**Section sources**
- [route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)
- [route.ts:73-90](file://app/api/send-email/route.ts#L73-L90)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [auditLog.js:5-8](file://src/api/auditLog.js#L5-L8)

## Conclusion
The communication and notification system provides enterprise-grade reliability through:
- **Dual email delivery channels**: Secure server-side Gmail SMTP for administrative communications and browser-based EmailJS for public contact submissions
- **Robust inquiry management**: Complete workflow with status tracking, follow-up scheduling, note-taking, and audit integration
- **Advanced audit logging**: Comprehensive compliance tracking with developer account exclusions and detailed filtering capabilities
- **Multi-provider support**: Redundant email delivery mechanisms ensuring high availability
- **Enterprise error handling**: Comprehensive error handling, logging, and recovery mechanisms throughout the system

Administrators should ensure environment variables and database settings are properly configured, monitor audit logs for compliance requirements, and leverage the dual-channel architecture for maximum reliability and spam prevention. The system's modular design allows for easy customization and extension while maintaining operational stability.