# Conditional shared pilot

The November 15 proposal explores a four-account pilot. A prototype handoff and a small, agreed finishing pass were the initial focus. A shared pilot, staffing, support terms and operating costs require separate agreement.

## Problem, goals and users

Ed needs a compact daily view and a clear way to coordinate work with his staff. The new brief also describes broad business functions whose workflows and existing providers are not yet defined. The pilot should improve daily coordination without creating duplicate systems the club must operate indefinitely.

Proposed goals and acceptance measures:

1. Each of the four named pilot users can sign in and find their assigned work, approved contact directory and calendar shortcut/view without switching demo identities.
2. A task assigned on one device appears for its assignee on another; opening, updating and completing it preserves the correct actor, state and history. Repeated requests do not create duplicate tasks or alerts.
3. Ed can inspect project ownership, due work and completion, while server-enforced access rules prevent unauthorized record access.
4. Ed and one staff member complete the agreed daily walkthrough unaided during the pilot. Use that feedback to assess usefulness; do not invent revenue, lead-generation or productivity claims.
5. A named operator can export the pilot's data and restore a backup in a test environment using the handoff instructions.

User stories:

- As a staff member, I can see and update the work assigned to me so that I know what to do next.
- As Ed, I can assign work and inspect its progress so that follow-ups do not depend on verbal reminders.
- As a team member, I can find a contact and open the approved source record so that I do not maintain duplicate account/document histories.
- As the eventual operator, I can manage users, recover data and understand service costs so that the club is not the permanent help desk.

## Build for the first shared pilot

| Deliverable | Included boundary | Completion evidence |
| --- | --- | --- |
| Mission Control home | Compact appointments/tasks, contact search and last six opened contacts, project overview, month/week calendar area and clearly identified shortcuts. Adapt Ed's layout and branding while retaining Dylan's approved typography. | Desktop and narrow-screen walkthrough; no invented market values, presence or system-health indicators. |
| Tasks and projects | Contact-linked or internal tasks; owner, due date, notes, project, open/complete state; project details and linked tasks. Simple assignment/seen/completion alerts inside the app, with optional sound while open. | Assignment-to-completion works across two authenticated devices; changes survive reload and concurrent edits do not silently overwrite work. Seen means actually opened, not merely delivered. |
| Lightweight contact directory | Basic contact/household label, contact details, responsible person, operational notes and an approved source-record link. Search and recent access. | Authorized staff find the intended contact; restricted records remain inaccessible through both UI and server requests. |
| Simple EdFunnel | Reuse the opportunity workflow for manually entered prospects/referrals: source, owner, agreed stage and next action. Preserve advisor-recruiting records in the local prototype; any pilot recruiting view reuses this model. | A prospect can be entered, assigned and followed up without automatic external outreach. This tracks leads; it does not generate them. |
| Small Launchpad | Reuse projects for marketing initiatives, campaign/event tasks, dates, owners and reference links. | A marketing project opens to its tasks and supporting resources. No campaign sender or attribution engine. |
| Shared foundation | One firm, four named pilot accounts, managed authentication, owner/staff roles, explicit record-sharing rules, shared durable storage, essential change history, export and recoverable backups. | Identity/access tests, cross-device persistence, safe failure states, export and a demonstrated backup restore. Managed authentication still requires real server-side authorization. |

The existing local Contacts, Projects, Opportunities, Team and task workflows remain available for review. Scoping the shared release does not delete the user's saved demo records or silently treat every prototype automation as an approved business rule. Default owners, follow-up intervals and stages must be simplified or confirmed before live use.

Pilot data boundary: keep full account information, financial profiles, signed contracts, suitability questionnaires and document files in Ed's approved existing systems. A contact identifier or secure link can connect the daily work to those records. Keep operational notes within the agreed pilot data policy; a small directory still needs access controls.

If contact setup is needed, include one agreed, cleaned basic-contact CSV and one field-mapping/import pass. Extensive cleanup, ongoing synchronization and historical migration are separate work.

## Connect to existing tools

Distinguish **open a tool** (ordinary shortcut), **read its data** (authenticated integration), and **write back to it** (additional workflow and synchronization). A tab label does not imply all three.

| Need | Recommended first version | What remains conditional or deferred |
| --- | --- | --- |
| Calendar | Target one live data integration: read appointments from one selected Google calendar per pilot user. Open Google Calendar for scheduling/edits. Display last refresh and connection errors. | Authorized accounts, recurrence/time-zone/privacy behavior and actual access must be checked. No event writes, invitations or two-way scheduling in v1. If blocked, use an explicit Open Calendar shortcut and record the embedded live view as deferred; never call the fallback full integration. |
| Email, phone and SMS | Open the firm's existing mailbox and RingCentral tools using verified destinations. Retain reviewed draft preparation and manual conversation notes where useful. | No inbox ingestion, unread counts claimed from providers, call recording ingestion, SMS sending or automatic external messaging. |
| General team chat / Ed Chat | Propose an Open Team Chat shortcut to Google Chat if Ed's Workspace setup permits it and his team accepts it. Use Mission Control for task alerts and task notes. | Google Chat supports direct/group messages and spaces, but actual enablement/use is unverified. No embedded chat history, Chat API or browser-to-Chat notification bridge in this scope. The existing custom chat remains a local prototype. A custom shared messenger would require an explicit scope tradeoff. |
| Existing client records | Keep Redtail as the current authoritative client-record system for this pilot, subject to Ed confirming it is still in use. Use verified record links where supported, otherwise a normal application link. | No promised Redtail API access, bidirectional sync or replacement migration. Exact subscription/access is not yet known. |
| Marketing | Link to FMG and the approved marketing resources he already uses; track campaign work as projects in Mission Control. | No assumption about FMG API entitlements or automated publishing. Confirm the current tool inventory first. |
| Documents / Compliance | Open the firm's existing approved document and compliance destinations. Track a reminder or task leading to the relevant source record if needed. | Do not select a new document repository or imply that a task checkbox establishes compliance approval. Provider and workflow remain Ed/Chris inputs. |
| Administration / EdFolio | Useful links to the actual payroll/admin and portfolio/research tools once Ed identifies them. | Payroll and portfolio vendors are currently unknown. No vendor-specific integration is promised. |
| Economic Events / Market Glance | Curated links to Ed's chosen sources initially. | Live quotes, headline feeds, economic-event feeds, licensing and refresh behavior wait for a separate need and provider decision. |
| All Systems Go | Ed-only link to existing provider consoles/status pages, where useful. Monitor the CRM's own failures/backups as part of operating it. | No unified monitoring of unrelated AWS automations, document processing, bookkeeping or integrations. A link must not show an invented healthy status. |

Google supports read-only Calendar event permissions, so the proposed view can be separated from event editing: [Calendar authorization scopes](https://developers.google.com/workspace/calendar/api/auth). Google Chat supports [direct/group messages](https://support.google.com/chat/answer/7652736) and [team spaces](https://support.google.com/a/users/answer/11219858?hl=en). These are verified product capabilities, not confirmation of Ed's account setup or authorization. All other mappings above are proposed shortcuts based on Ed's reported tools, not validated API integrations.

## Wait for a later, separately scoped project

1. **Financial/compliance workflows:** full Client Control Center documents/accounts, suitability/IPS, RAQ/IAC processing, approval engines, annual-review automation, signatures, portfolio aggregation and investment analysis.
2. **HR and business operations:** timesheet/payroll workflows, employee administration, accounting/bookkeeping and firm-wide system monitoring or real-time staff presence.
3. **Communications infrastructure:** custom general-purpose shared chat, attachments, mobile/background push, email/call/SMS ingestion, automatic sends and multi-provider sync.
4. **Growth automation and AI:** lead sourcing, enrichment, campaign execution/attribution, autonomous follow-ups and live AI working on client data. EdFunnel v1 is tracking; a later lead-generation experiment needs one defined source, handoff and success measure.
5. **Large migration or product expansion:** full Redtail replacement, historical emails/documents, custom role builders, client portals, mobile apps, additional firms and unlimited custom reports.

Ed's wording “payroll administration” or “portfolio information” does not itself demand a new payroll engine or trading platform. Clarify whether each later page is a shortcut, a read-only summary or a new operational workflow before estimating it.

## Phases and finish line

1. **Local alignment:** adapt the prototype layout and map the five named tabs to the limited functions/shortcuts above. Review with fictional records. Resolve the roster, record access, remaining page descriptions and which tools remain authoritative. This planning document does not authorize those UI changes yet.
2. **Shared pilot foundation:** after the scope is agreed, build the bounded shared features and validate permissions, concurrent edits, notifications, export and recovery using test data. Choose an Ed-owned hosting setup after access/cost review; AWS is his stated preference, not yet a configured deployment.
3. **Calendar feasibility and pilot:** one bounded investigation of selected-calendar access before committing the live calendar view. Propose a maximum of one club work session for the initial access/feasibility check; record fallback/deferral rather than continuing an indefinite investigation. Ed must approve the pilot audience/data and the deployment separately; the review demo uses fictional records.
4. **Acceptance and handoff:** four named pilot users, two consolidated feedback rounds limited to this scope, one walkthrough, source/configuration documentation, known limitations, data export/restore instructions and a named operating owner. Expansion requests go into a later phase or replace an existing deliverable.

Proposed support boundary to agree: a two-week post-handoff window for reproducible defects in the accepted scope, within a fixed club-hours allowance set before the pilot. New features, vendor changes, ongoing availability monitoring and an on-call/uptime commitment are outside the free build. Do not promise a production pilot unless a named person can operate it afterward; otherwise finish with a validated prototype and handoff plan. An unresolved defect that blocks acceptance is not a completed deliverable.

A future pilot needs an agreed budget owner for hosting, database services, backups and paid APIs. Costs need explicit selection and caps before provisioning. Free development does not mean free operating services or indefinite student maintenance. No specific provider price or club time budget is asserted here.

## Decisions before commitment

| Owner | Needed decision | Blocks |
| --- | --- | --- |
| Dylan / AI Garage | Available team capacity, fixed effort allowance, accepted scope, two review rounds and support cap | Any delivery-date or production-support promise |
| Ed | Confirm four staff identities, owner/staff access and which records may be shared | Shared pilot configuration |
| Ed / Chris | Current authoritative systems and acceptable pilot data/communications handling | Real-record pilot |
| Ed | Remaining page briefs, subscriptions, existing Chat use, selected calendars and access | Live connections; does not block local design work |
| Ed / operating owner | Budget, ownership of accounts/code/data, backup operation and support after handoff | Deployment and ongoing live use |
