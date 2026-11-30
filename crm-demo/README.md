# Mission Control walkthrough

The CRM runs entirely in the browser. All contacts and activities in the starting state are fictional. The sample day is November 3, 2026.

## Six places to work

- **Home / Mission Control:** current due/overdue tasks beside a seven-day agenda showing meetings and open task deadlines, followed by a navigable month calendar with day details. Add internal or contact-linked tasks, open their details, and mark work done. Contact-linked tasks retain the explicit conversation action. A compact active-project list appears above the month calendar. Practice metrics, recruiting, drafts and connection details remain below.
- **Tasks:** one next activity, a short queue, and collapsed upcoming and completed activities. Add tasks or choose Mark done separately from Record conversation. Home and Tasks share the current-demo-member/all-team filter for open and completed work; email drafts remain explicitly whole-team.
- **Projects:** a distinct list with active/completed/all filters. Open a project to edit its plan, owner, target date and status, add tasks or link existing work, and inspect open/completed/cancelled tasks.
- **Contacts:** one searchable directory for clients, advisors, and leads. A person’s profile contains their personal notes, activities, referrals, drafts, conversation history, and fit checks.
- **Opportunities:** a single list for advisor recruiting or client leads. Update the conversation to agree on the next stage and schedule the follow-up together.

- **Team:** group/direct local conversations, optional task links, per-member unread updates and automatic seen status. Demo as changes the demo member; it is not a login.

Contact records use Contact overview, Personal notes, Activities, Relationships & referrals, and Notes & history. The interface borrows familiar CRM terminology without claiming a Redtail integration.

## A three-minute walkthrough

1. From Tasks, choose **Record conversation** for Patricia. Add a note and save. The CRM completes her due check-in, schedules the next one for February 1, 2027, and prepares a personal draft. Choose **Undo last change** to restore the prior state.
2. Open Patricia’s record from Contacts and choose **Record an introduction**. Enter a fictional new contact. The CRM creates or finds that person, records the connection, assigns a follow-up, and drafts a thank-you for Patricia.
3. In Opportunities, update Elena Brooks and explicitly choose the next stage. Her stage and next task update together; her manually confirmed fit checks stay unchanged.
4. Open a draft to review its recipient, subject, and wording. Use your own recipient address for the demo. Check the review box, then **Open email to send** in Gmail or your default email app. Click Send there, return to the CRM, and choose **Yes, mark as sent**. Saving and reloading retains edits. Edited drafts are protected from later automatic replacement. Saving in the CRM sends nothing.

No answer suggests a retry for the next demo day; voicemail suggests two days. Both allow a different date and leave the last completed conversation unchanged. Adding an advisor assigns Chris; adding a client lead assigns Stephanie; adding a client assigns Ed. New contacts receive a next-step task. Existing matching future tasks and unedited pending drafts are reused to avoid duplicates.

## Conversation outcomes

The same conversation form offers up to ten outcomes, based on the contact type and opportunity stage. Date fields appear only when needed, with suggested dates based on the fixed demo day. All dates can be changed to that day or later; meeting time is optional and uses Ed’s local time. The preview states what will happen before saving.

| Outcome | Result |
| --- | --- |
| Connected — keep current plan | Logs the conversation, completes the selected activity, retains or schedules the next step, and prepares a draft. Completed client check-ins retain the quarterly cadence. |
| Ready to move to the next stage | Explicitly advances an open opportunity and plans follow-up; fit checks remain manual. |
| Follow-up needed | Saves the conversation and schedules a follow-up on the chosen date, with a draft. |
| Meeting booked | Saves a meeting activity with date and optional time, and prepares a draft. No calendar invitation is sent. |
| Waiting on documents or information | Schedules a dated check-back and prepares a draft. |
| Asked to call back later | Records the conversation and schedules a callback, with no new draft. |
| Left voicemail | Records an attempt and schedules a retry; no completed conversation or new draft is fabricated. |
| No answer | Records an attempt and schedules a retry; no new draft. |
| Not interested — close opportunity | Available for advisors and prospects. Closes the opportunity; only individually selected other tasks are cancelled, and drafts are archived only when that option is checked. Unselected work and drafts remain. The activity for the recorded conversation is completed. Contact, stage, criteria, and history are retained. |
| Other — save a note only | Requires a note and leaves activities, stages, drafts, and the last conversation date unchanged. |

A changed outcome reschedules an existing generated follow-up where possible rather than duplicating it. Closing an opportunity keeps all other tasks by default. Its optional cancellation list includes only other open tasks for that contact, with no preselected boxes. Retained work remains visible, editable and completable in Tasks and projects even while the opportunity is closed. New outreach/conversations and email handoff remain blocked until reopening. Completed and cancelled activities remain distinct in saved data.

Closed opportunities appear in a collapsed section below the active pipeline. They can be reopened from there or from the contact record; reopening reuses a suitable future follow-up or schedules one and does not restore previously cancelled activities or archived drafts. Undo restores the previous state within the current session.

## List sorting

Tasks, Contacts and Opportunities each have one Sort menu; Projects has an active/completed/all filter. Choices persist independently in this browser under `ed-haro-crm-list-sorts-v1`, without changing contact records or the undo history.

- **Tasks:** due date earliest/latest, contact name, assigned team member, or activity type. Due, upcoming and completed activity sections remain separate. Within a day, date sorting uses meeting time; untimed activities come first in ascending date order.
- **Contacts:** name A–Z/Z–A, next activity soonest, longest without a conversation, most recent conversation, highest assets, assigned team member, or most introductions. Search and contact-type filters continue to apply.
- **Opportunities:** next activity soonest, stage earliest/furthest along, name A–Z/Z–A, longest without a conversation, assigned team member, or most confirmed fit checks. Active and closed opportunities remain separate; advisor and client-lead pipelines keep their filter.

Next-activity sorting ignores completed and cancelled tasks and places contacts without scheduled work last. Longest-without-conversation sorting places contacts with no conversation recorded first; most-recent sorting places them last. Stage ordering follows the actual pipeline sequence. Ties use stable name/ID ordering. When helpful, rows show the selected sorting value next to the contact details. If local storage is unavailable, the choices last for the current session.

## Run locally

Run `npm run build`, then `npm start` from this directory, and open http://127.0.0.1:4173. Node.js runs the scripts and tests; Python 3 serves the files. There are no third-party runtime dependencies. The build script prepares content-hashed asset URLs to avoid stale files after deployment. Re-run it after editing application files. Serve `dist/` with any static web server. Run `npm run check` and `npm test` for validation.

## Persistence and boundaries

Changes live in this browser’s local storage under `ed-haro-crm-demo-v1`. Schema version 4 accepts saved versions one through four and adds missing empty project/team collections without rewriting contacts, tasks, referrals, or drafts. Projects and task notes/links persist with the same storage key. No example projects, team messages or assignment history are inserted into existing records. Team messages, notification read state and current assignment seen states and legacy acknowledgments are included in the demo export. The separate `ed-haro-crm-team-ui-v1` key stores the selected demo member, per-member sound preferences and per-conversation unsent drafts; these UI preferences are not part of the data export or undo snapshots. Reset clears unsent Team drafts, while retaining member/sound preferences. Undo restores the previous CRM snapshot including its Team events/read states; reading an update or opening a task to mark it seen does not add an undo entry. Changes persist across reloads but do not sync between people, browsers, devices, or hosting origins. Undo retains the last eight changes during the current tab session. Demo options includes export and reset; reset is also undoable during the session. If browser storage is unavailable, changes last only for the current tab session. Clearing browser data removes saved changes.

The task/calendar demo date remains November 3, 2026 for repeatable presentations. Team activity timestamps use the actual local activity time. The automations run in this browser when a user saves an action; there are no unattended jobs or external calls. The Edifier uses editable templates, not a live AI or trained voice model. External email drafts require human and any applicable compliance review. An explicit click opens a prepared email in Gmail or the default email app; the user sends from that account. The CRM has no mailbox connection and cannot verify delivery. Sent status requires a separate manual confirmation. Fit checks remain manually confirmed conversation facts. Next-step readiness is a separate team choice (Not assessed, Ready for next step, Needs more conversation); four checks never automatically mark a record ready. Saved records without a readiness choice remain unassessed.

The hosted demo is publicly accessible. It has no shared database, roles, immutable audit log, compliance approval engine, or Redtail/Google/RingCentral/AWS integrations. Use fictional data. A production implementation requires a separately agreed scope.



## Files

- `dist/index.html`: entry point and dialogs.
- `dist/styles.css`: responsive design and keyboard focus states.
- `dist/app.js`: six views, contact/project/task details, forms, local persistence and undo.
- `dist/dashboard.js`: non-mutating practice totals, weekly agenda, pipeline summaries and honest connection capability descriptions.
- `dist/model.js`: fictional data, migration and workflow rules.
- `dist/email.js`: email fields, review validation, compose links, pending/sent states and manual sent history.
- `dist/team.js`: local message threads, notification read state, assignment/seen events and demo preferences.
- `dist/sorting.js`: sort options, saved-preference validation and non-mutating list comparators.
- `scripts/version-assets.mjs`: prepares versioned files in `dist/assets/` and updates the HTML entry point. Edit the original `dist/*.js` and `dist/styles.css`; the asset copies are generated.
- `tests/model.test.js`, `tests/tasks.test.js`, `tests/sorting.test.js`, `tests/email.test.js`, `tests/dashboard.test.js`, `tests/projects.test.js`, `tests/team.test.js`, and `tests/simplification.test.js`: 85 checks for workflows, task completion/assignment, ordering, review/revocation, handoff, manual sent confirmation, owner filtering, calendar boundaries, per-member message/read scoping, current-assignee seen state, quieter task alerts, manual readiness, selective closure, additive migration and event undo.
- `DESIGN.md`: design direction and scope.


## Reviewed email flow

Drafts are editable template-based follow-ups, introductions or thank-yous. They include a recipient and subject. Existing drafts receive defaults without resetting records. Saving a draft does not send anything; changing recipient, subject or body clears a previous review and handoff. Sending to the seeded example.com addresses is blocked; use your own address to try the demo.

After review, **Open email to send** opens a compose window with the exact reviewed fields. Gmail uses [Google’s documented mailto handler](https://support.google.com/chrome/a/answer/9027408); the default email-app option uses [RFC 6068 mailto encoding](https://www.rfc-editor.org/rfc/rfc6068). Both require the user to click Send in the email app. Copy text remains available if the browser has no email handler or a long message does not open correctly.

Opening email leaves the draft pending. **Yes, mark as sent** is available only after a reviewed handoff and records a manual confirmation in contact history, then removes it from Tasks’s pending list. This is not a delivery receipt. Sent messages stay readable in the contact record. Archived drafts cannot be emailed, including after an opportunity is reopened; prepare a new message instead. These are demo workflow checks, not a compliance approval system.



## Home and connections

Mission Control is the default page. The daily task list, seven-day agenda, month calendar and Tasks completion list share the selected demo-member/all-team scope. Practice totals and email drafts are labeled whole-team. Due activities include overdue work; the seven-day agenda begins on the fixed demo date and excludes completed/cancelled work. Closed opportunities are excluded from active pipeline counts. Follow-up email counts represent pending drafts for open relationships, not unread inbox messages. Preserved drafts on closed opportunities remain accessible in the contact record with a paused status. Manual sent confirmations remove a draft from those counts.

The AUM card uses fictional household assets and a sample milestone; it does not imply an investment return or historical performance. No invented trend chart or imported account snapshot is shown. All four metric cards and pipeline/email shortcuts lead to existing working screens.

Connection cards distinguish current capability from planned integration: email supports reviewed compose links, Google Calendar is not synced, and WhatsApp is an optional later phase. Setup details describe what connecting would add; they do not authorize accounts or simulate a successful connection. See [INTEGRATIONS.md](INTEGRATIONS.md) for the implementation prerequisites.

## Laptop layout

Laptop screens are the design priority: 1366×768 and 1440×900. The workspace expands to 1480px, with persistent navigation, the agenda beside current tasks, and a larger calendar below. On wide laptops, completion controls sit beside task details to reduce row height. Practice metrics and the recruiting/email panels follow the calendar. Contacts and Opportunities use compact rows and sticky search/sort controls. Review dialogs are wider, with recipient/subject and review/email-app controls arranged horizontally. Connection cards show concise status and setup actions; the setup dialogs retain the complete explanations. Existing narrow-screen fallbacks remain, but phone-specific optimization is not part of the current design direction.
