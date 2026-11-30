# Prototype validation history

Dated notes from the original test runs. The most recent behavior appears first.

## November 17 — always show meetings and deadlines

Removed the weekly/monthly deadline toggles and meetings-only calendar default. Both views include all open activities for the selected owner/date. Existing mixed-activity regression updated; all 85 tests, syntax checks and asset build pass.

# Verification

## November 14, 2026 — local simplification pass

- Implemented the [authorized slice](../docs/project-status.md): Home/Tasks navigation; meetings-first calendar with optional deadlines; lighter task receipt; quieter alerts; manual readiness; selective closure. Retained Charter typography. Project progress now uses completed/total task counts.
- `npm run check`, `npm test`, `npm run build` pass: **85/85 tests**, zero failures/skips. Nine focused tests in `simplification.test.js` cover calendar/default/toggle/owner reconciliation, readiness independence, preserved/actionable closed-contact tasks, selective cancellation and draft archiving, invalid-selection atomicity, paused draft editing/send guards, legacy migration, group/direct alert distinction and seen/read persistence. Updated earlier tests to assert the new authorized semantics, retaining unrelated coverage.
- Initial regression run exposed two old expectations: closed-contact tasks disappearing from dashboard counts and reopening always creating a new dated task. Updated checks to verify retained visibility and reuse of an existing suitable future task; corrected reopening dialog copy. No fabricated seed/calendar records.
- Browser QA at isolated `http://localhost:4177`: deadline toggle synchronizes weekly/monthly views while task count stays unchanged. A temporary 14:30 saved meeting appears in both calendars with deadlines off; undo restores the prior state. Keyboard navigation opens Tasks and the brand link returns Home.
- Assigned an internal task Ed→Chris. Opening details as Ed leaves it unseen; opening as Chris records Seen and clears the bell, with no acknowledgment button or new alert. An edit by Ed appears under All activity while Chris’s bell stays zero. Completing as Chris alerts Ed. No Team message was posted; group/direct behavior is covered by unit tests.
- Daniel’s four checked prompts initially show Not assessed. Explicitly selecting Ready for next step updates the pipeline and persists after reload. Created two temporary contact-linked tasks and an unsent template draft. Closing Daniel’s opportunity with only one cancellation box selected completed the conversation activity, cancelled the chosen callback, retained the other task and preserved the unarchived draft with a paused email handoff. Undo via Demo options restores the opportunity/tasks; repeating closure and reloading retains the decisions. The retained task remains editable after closure.
- QA export comparison: all original people except the deliberately changed Daniel record, all original tasks except his completed conversation activity, all referrals and all projects exactly match the baseline. Only the three deliberate QA tasks, Daniel’s readiness/history, one preserved draft and local Team events differ. After testing, Reset/export exactly equals the original QA baseline. QA tab closed; selected member Ed, sound off. Main `127.0.0.1` review export before/after refresh is **exactly unchanged**, including the existing project.
- Targeted layout bounds at 1366×768: all navigation fits; current tasks end at approximately y=609, inside the laptop viewport. At 390×844 there is no horizontal document overflow. These are targeted checks, not a comprehensive phone/accessibility audit. Temporary viewport override reset. No captured browser warnings/errors in QA or the main preview.
- [Home screenshot](../screenshots/crm-simplified-home.jpg) shows the unchanged review records; [closure screenshot](../screenshots/crm-selective-closure.jpg) contains isolated fictional QA tasks. Source comparison proves `seedState()` is byte-identical. Same schema v4 and storage key; optional readiness/seen fields, no forced migration rewrite. Old acknowledgments/cancelled work/drafts are retained; no retroactive state cleanup.

## November 14, 2026 — Charter typography refinement

- Dylan disliked the heavy sans-serif branding. Switched the Mission Control wordmark, dashboard title and MC monogram to regular-weight Charter, with Bitstream Charter/Georgia/serif fallbacks. Kept the interface body text unchanged. Desktop title is 42px; responsive sizes retain prominence. The favicon uses the same serif direction.
- Charter is available on this development Mac. No font files were copied, dependencies installed or external font requests added; other devices use an available fallback.
- `npm run build` passes and generated asset references resolve. All six authored JavaScript modules are byte-identical to the pre-change snapshot. Runtime unit tests were not rerun for this CSS/favicon-only change; the preceding 76-test pass remains historical.
- Browser preview at the user's current 1045px width confirms regular-weight serif branding, readable attribution and navigation, with no horizontal document overflow. A 390px bounds check confirms no horizontal document overflow or brand/control overlap. Temporary viewport override reset; no captured browser warnings/errors. [Charter preview](../screenshots/crm-mission-control-charter.jpg).

## November 14, 2026 — Mission Control prominence

- Dylan requested a more prominent Mission Control identity. Made it the bold primary header wordmark across all six views, with Ed Haro as smaller attribution; changed the monogram/favicon to MC. Increased the dashboard title from 30px to 40px on desktop, placing the demo date below. Kept the 72px desktop header and compact daily-work layout.
- Preserved the existing navy/white/light-gray palette and Avenir typography. Responsive header rules keep branding and member controls separate from the scrollable navigation on smaller screens. No workflow, model, schema, seed, storage or dependency changes.
- `npm run check`, `npm test` and `npm run build` pass; **76/76 existing tests** pass. No new tests added for the typography/markup change. Source comparison confirms the five model/workflow modules are unchanged and app.js only changes the two presentation templates.
- Browser check at the default 1280×720 view: readable header and dashboard, compact agenda/tasks retained. DOM bounds checks at 1366×768, 850×900 and 390×844 found no horizontal document overflow or brand/member-control overlap; desktop navigation fits without scrolling. These were targeted header checks, not a full phone or accessibility audit. Temporary viewport override reset.
- Contacts navigation preserves the wordmark; Enter on the brand link returns to the dashboard. No captured browser warnings/errors. Browser verification was read-only navigation; existing records were not edited/reset. [Preview screenshot](../screenshots/crm-mission-control-branding.jpg).

## November 14, 2026 — local Team prototype

- Dylan authorized team messaging and task notifications, local only. Implemented group/direct threads, task-linked discussions, per-member unread states, persistent composer drafts, task assignment/update/completion/cancellation alerts, explicit acknowledgment and an optional chime. Demo identities are selectable, not authenticated. These choices remain provisional pending Ed’s brief.
- `npm run check`, `npm test` and `npm run build` pass: **76/76 tests**, zero failures/skips. Twelve Team tests cover additive migration/no invented history; group/direct recipient scoping; invalid input atomicity; member/thread read behavior; read versus acknowledgment; self-assignment/no-op suppression; explicit idempotent acknowledgment; stale assignment rejection after reassignment; task changes/completion; generated task/cancellation workflows; persistence/undo snapshots; and per-member sound/draft defaults.
- Browser QA used `http://localhost:4177`, isolated from the user’s `http://127.0.0.1:4177` storage. As Ed, created an internal agenda task assigned to Chris. Chris’s bell showed one assignment. Opening it left acknowledgment pending; choosing Acknowledge in demo generated Ed’s update. Discuss with team preselected the task link; the posted group message opened the correct task. Chris completed it; Ed saw separate acknowledgment and completion notifications. Reload retained the acknowledgment and messages.
- Posted two group messages and one Ed→Chris direct message. Stephanie’s direct thread with Ed remained empty. Reading Everyone left Chris’s direct message unread. Ed’s unsent direct draft survived reload with literal `<review>` text intact and remained separate from other members/threads. Mark all read cleared Ed’s alerts. Message Undo removed the temporary post and both recipient notifications. Keyboard Enter opened Team.
- Enabled/Test chime returned “Test chime played on this device,” then disabled it. This checks the browser AudioContext/control path, not an audible listening assessment. No system notification permission prompt was requested. Chime defaults and per-member preferences are covered by unit tests.
- Export comparison proved all original people/history, tasks, projects, drafts, referrals and automation runs unchanged. Only the intentional new completed internal task and Team data differed: three messages, eight expected notification records, one acknowledged assignment. Reset/export then exactly matched `migrateState(seedState())` after excluding the export-only notice. QA drafts were cleared, sound left off and the selected member left Ed. The QA tab was closed. Main review records were not edited or reset; the refreshed preview was left on the empty Team view.
- Visual checks at **1366×768 and 1440×900** covered six-item navigation, member switch/bell, thread/composer and notification list. Message entry and Post locally remained visible together at both laptop sizes. A narrow 390px DOM bounds check also found no horizontal document overflow; this was not a complete phone review or accessibility audit. No captured browser warnings/errors in QA or the main preview.
- Screenshots contain temporary fictional QA activity: [Team discussion](../screenshots/crm-team-messaging-prototype.jpg), [task updates](../screenshots/crm-task-notifications-prototype.jpg). They illustrate the flow; no sample conversations or assignment history are injected into the review data.
- Source seed is unchanged from the pre-iteration backup. Schema v4 adds team arrays; existing key and v1–v4 migration remain. Browser tests validate one-tab simulation, not cross-tab concurrency, authentication or another user’s receipt. Task/calendar day stays November 3; Team timestamps record actual local activity time.

## November 14, 2026 — projects and task-details prototype (latest)

- `npm run check`, `npm test`, `npm run build` pass: **64/64 tests**, zero failures/skips. Eight new tests cover v1/v2/v3 migration/preservation, contact-independent activity selection, task editing and identity protection, independent project status, atomic validation, internal-task sorting, and opportunity closure retaining project history while leaving internal work open.
- Source seed compared against the pre-change backup: unchanged. The only schema change is additive v3 support and an empty projects collection, with optional task metadata on newly created/edited tasks. No dependency or framework added.
- Browser QA ran at `http://localhost:4177`, a separate storage origin from the user's `http://127.0.0.1:4177` preview. Created the fictional Team workshop project; set owner, target, notes and In progress status; added an internal task with no contact. Confirmed the internal task could lead Today, with no Record conversation button.
- Edited task notes, owner (Ed → Stephanie) and due date (November 1 → November 4). Reloaded and confirmed project/task details persisted. The whole-team calendar showed the internal task and opened its detail drawer. Ed-only filtering excluded Stephanie's open task.
- Linked the existing relationship-playbook task, undid/relinked it, removed its project through task details and undid that removal. Its contact, owner, due date and workflow identity remained. Created a standalone task with neither a contact nor project; Undo removed it and closed the now-invalid drawer.
- Completed the internal task, inspected read-only details, undid completion and completed again. Reload retained the completed task in its project's collapsed history and updated counts. Project status changed to Completed while the linked playbook remained open; a notice explained the outstanding work, and active/completed filters reflected the project status. Restoring In progress did not reopen completed work.
- Export comparison after these flows proved all original people/history, drafts, referrals and automation runs unchanged, with only the intended new project/task and playbook project link differing. QA was then reset through its UI; its final exported JSON exactly equals `migrateState(seedState())`, with no temporary projects/tasks/links/notes left. The user's main-origin records were not edited or reset; that tab was reloaded and left on Projects.
- Visual and overflow checks at **1366×768 and 1440×900** covered the Projects list/empty state, project drawer, task details and the fifth navigation item. No document/drawer horizontal overflow. Enter opened Projects/project details, focus landed on the drawer close control, and Escape dismissed it. No phone QA or comprehensive accessibility audit was performed.
- No captured browser warnings/errors. [Project details screenshot with temporary fictional QA data](../screenshots/crm-projects-prototype.jpg). The screenshot is an example; the review origin starts with no projects until the user creates one.

## November 14, 2026 — local Mission Control iteration

- Dylan authorized the two fixes and dashboard work, local only. Ed's brief and remaining scope decisions are still open. No deployment, message, external composer, calendar invitation or account connection was attempted.
- `npm run check`, `npm test` and `npm run build` pass: **56/56 tests**, zero failures/skips. Four new task tests cover isolated completion, rejection before mutation, owner assignment and input validation; two email tests cover explicit revocation/validation; two dashboard tests cover consistent owner scope and Monday-first month/year/leap boundaries. Focused task/email tests first failed against the old behavior and passed after the fixes.
- Browser at isolated origin `http://127.0.0.1:4177`: created a contact-linked task for Rachel assigned to Stephanie, completed it, undid completion, completed again and reloaded. Comparing exported JSON against the baseline proved that only the new task was added/completed; original tasks, people/history, referrals and drafts stayed unchanged. Completed-work scope follows the same owner filter.
- Browser email regression: prepared a fictional test draft, entered a test recipient, checked review and saved/reloaded. Then unchecked review, saved without changing wording, reloaded and reopened. The review checkbox stayed false and Open email to send remained disabled. No composer was opened. Prior-handoff removal and renewed-review requirements are covered by the model regression test.
- Browser calendar checks: Ed/all-team counts reconcile; selected November 4 shows Susan's task and prefills that date in Add task. Navigated November → December → January and back, including Enter-key activation. The existing conversation workflow saved a November 16 meeting at 14:30, which appeared as Meeting in day details; Undo restored it. Completing Ed's three due tasks shows the correct empty state; all three test changes were undone.
- Visual checks at **1366×768 and 1440×900**: agenda and current tasks are side by side, all default Ed actions and all four seeded whole-team actions fit on the shorter laptop, and no document-level horizontal overflow. The full month view/day details and persistent navigation were inspected. Contacts (20 records) and Opportunities (six active advisors) received a smoke check. No phone QA or full accessibility audit was performed.
- No captured browser warnings/errors. Screenshots: [daily dashboard](../screenshots/crm-mission-control-preview.jpg), [larger calendar](../screenshots/crm-mission-control-calendar.jpg).
- Compared the source seed against the pre-change backup: unchanged. QA began with the pristine fictional state, then was reset through its own UI; the final exported JSON exactly matches the initial baseline. Existing storage key, schema/migration, sort preferences and conversation/referral workflows remain. Existing regression tests cover those workflows; referrals were not re-entered in this browser session.

## November 12, 2026 — Mission Control baseline review

- Read the implementation against the November 11 requests. [Requirements matrix, findings and proposed next iteration](../docs/project-status.md).
- `npm run check` passed; all **48 existing tests passed**, with no failures or skips.
- `npm run build` passed. A repeated build produced identical SHA-256 hashes for all 13 `dist/` files. The app entry asset is still `app-5809222aac8b.js`.
- Read-only browser review at isolated localhost port 4177 covered Dashboard, Today, Contacts, Opportunities, Patricia's detail drawer and Add activity subject/date/assignee controls. Cancelled without saving. No console warnings/errors captured; no messages, invitations or compose windows opened.
- Inspected the existing Dashboard at 1366×768. This is a baseline smoke review, not a new full responsive or workflow validation; no 1440×900 or phone QA was performed in this session.
- Two open findings were reproduced in isolated Node memory and traced through UI source: Today uses conversation automation for an ordinary playbook task; an unchanged email save retains review/handoff metadata after the form's review checkbox is cleared. The existing 48 tests do not cover those UI intentions. See the review for proposed fixes and regression expectations.

## Historical verification

Verified November 9, 2026 against the simplified local demo.

- JavaScript syntax checks pass.
- All 13 automated model tests pass. Coverage includes existing sample totals and date arithmetic, migration preserving old records, completed conversations scheduling one future check-in and draft, missed-call retries without fabricated conversations, explicit stage changes preserving fit criteria, invalid updates failing before mutation, referral contact/task/draft creation and duplicate prevention, reuse of existing contacts and reminders, and protection of edited drafts.
- Browser: confirmed three primary navigation choices, Today, Contacts, and Opportunities.
- Browser: finished Patricia’s conversation; due queue reduced, her next check-in appeared for February 1, and a pending draft appeared. Undo restored the original due task and removed generated effects.
- Browser: searched for Patricia, opened her profile, introduced fictional Jordan Blake as an advisor; a contact and Chris follow-up appeared in Opportunities, and a thank-you appeared on Patricia’s profile.
- Browser: edited and saved the thank-you, reloaded, and verified the exact saved wording remained.
- Browser: advanced Elena to Conversation; a Chris follow-up appeared for November 6 while the count of fully confirmed fit checks stayed unchanged.
- Responsive: Today and Opportunities checked at 390 × 844, without document-level horizontal overflow. Corrected the mobile header/filter spacing and visually rechecked. Desktop preview also inspected.
- No browser console errors or warnings observed during tested flows.
- Local test data reset through the demo’s own controls after verification. Public visitor data is not part of the deploy; browser-local records are migrated when that visitor loads the updated app.

These checks cover the prototype’s demonstrated workflows. They are not production security, compliance, accessibility, or multi-user validation.

## Redtail-familiar navigation update

Verified November 9, 2026 after the terminology update:

- Confirmed exactly three primary destinations: Today, Contacts, Opportunities. No new navigation tabs were introduced.
- Contact search opens Contact overview with Personal notes, Activities, Relationships & referrals, and Notes & history. Existing fictional records were retained.
- Finished Patricia’s conversation from her contact record; the activity changed to February 1, the last conversation updated, and a draft appeared. Undo restored the previous records.
- Advanced Elena from the Opportunities list; her stage became Conversation and her Chris-assigned follow-up moved to November 6. Undo restored the original stage and activity.
- Inspected desktop Opportunities and all three views at 320px width; no document-level horizontal overflow. The longer navigation labels remain readable and accessible.
- All 13 existing workflow tests passed. No model or storage format changes were made. Browser console checks reported no warnings or errors.

## Expanded conversation outcomes

Verified November 9, 2026:

- All 26 model tests pass, including date/time validation before mutation, context-specific outcome availability, all six dated follow-up variants, duplicate avoidance, note-only records, closure and archived drafts, explicit reopening, saved-state migration, and repeated activity submission protection.
- Browser: booked Patricia’s meeting for November 16 at 14:30. Upcoming activities and the prepared draft both show the selected date/time. Undo restored the original due activity.
- Browser: closed Elena’s opportunity as not interested; the active count decreased, her record remained under Closed opportunities, and her contact record showed no scheduled activity. Reopening restored the prior stage and scheduled one new Chris activity. Both test changes were undone.
- Browser: switching between meeting, voicemail and note-only outcomes reveals only relevant fields and updates the effects preview. Saving a note-only outcome leaves the three due activities and zero drafts unchanged.
- Mobile at 390 × 844: no document or dialog horizontal overflow. The dialog body scrolls while Cancel and Save remain visible. No console errors or warnings observed.
- Existing records keep their storage key and version. New outcome metadata, cancellation flags and closed-opportunity status are additive and retained on reload.

## List sorting

Verified November 9, 2026:

- All 34 tests pass. New checks cover stable name order, scheduled/unscheduled contacts, completed and cancelled task exclusion, same-day meeting times, missing last-conversation dates, assets/owners/referrals/fit-check counts, logical stage ordering, activity sorting, safe preference fallback, and unchanged records/closed status.
- Browser: sorting Today by contact name brings Claire first while retaining the upcoming section. Contacts sorted by assets put Caroline ($5.4M), Diane ($4.2M), and Patricia ($3.8M) first.
- Browser: contact type and search still filter the sorted directory; searching Morgan within Clients returns Patricia.
- Browser: Opportunities sorted furthest along places Onboarding before Conversation, Values fit, and Introduced. After reloading, Contacts retains assets sorting, Opportunities retains its stage choice, and Today retains name sorting.
- Visually inspected desktop Contacts and phone Contacts/Opportunities. All three views were checked at 390px width without horizontal overflow. Browser console reported no warnings or errors.
- Sorting changed only display preferences during these browser checks; no contact records or tasks were modified.

## Reviewed email handoff

Verified November 9, 2026:

- All 42 tests pass. New tests cover existing-draft defaults, recipient/header validation, mandatory review, Unicode and reserved-character URL encoding, Gmail/default-app compose links, review invalidation after edits, pending versus sent states, duplicate manual sent confirmation, preservation of contact emails and tasks, and archived/closed draft restrictions.
- Browser: prepared a fictional Patricia follow-up, confirmed the sample address blocks email opening, entered a test address without opening email, and checked review. Inspected the generated Gmail and mailto links for the exact recipient/subject/body. No external email composer was opened and no email was sent.
- Browser: editing the subject cleared the review checkbox and removed the email link. Saving a reviewed draft and reloading retained its recipient, subject, review state and selected email app. The draft stayed pending with a Ready to send label.
- Desktop and 390px phone layout inspected. The dialog scrolls without page/dialog horizontal overflow; footer actions remain visible. No browser console errors or warnings appeared.
- Actual mailbox handoff and delivery remain unverified. Manual sent confirmation is covered by model tests, not a live email. The CRM deliberately cannot infer sent/delivered status from opening a link.

## Dashboard and connection overview

Verified November 9, 2026:

- All 48 tests pass. New tests reconcile AUM and goal progress, active advisor/client pipelines, whole-team attention counts, seven-day boundaries and time order, pending/reviewed/sent email counts, excluded closed/cancelled/completed records, empty states, and non-mutation.
- Browser: Dashboard opens as the default home page. The AUM card opens Contacts filtered to Clients; the client-lead shortcut opens the correct Opportunities pipeline; Open Today selects the whole team; View follow-up emails expands and focuses the pending-email section. Existing local draft content and sort preferences remain available.
- Browser: Calendar and WhatsApp setup details accurately show disconnected/optional states and distinguish current demo behavior from planned integration. No account reads, authorization, calendar writes or messages occurred.
- Desktop and 390px phone layout visually inspected. All four navigation labels fit. Page and setup dialog have no horizontal overflow; dialog actions remain available. No console warnings or errors were observed.
- Screenshot: parent project crm-dashboard-preview.jpg. Live account integration remains unavailable in this static demo; see INTEGRATIONS.md.

## Laptop-first layout

Verified November 9, 2026 at 1440×900 and 1366×768, per the user’s laptop preference:

- Dashboard uses the available width, four summary cards, and a three-column workspace. Connections occupy the space below recruiting/email instead of forcing a long page. At 1366×768, the agenda and connection cards ended at approximately 752px and 757px respectively, inside the viewport. No horizontal overflow.
- Contacts: 66px rows with the selected sorting value alongside contact metadata; seven full records visible at 1366×768. Scrolling keeps the navigation and filters aligned at 72px. Existing sorting preferences and records remain intact.
- Opportunities: all six candidates fit in the shorter laptop view. Header and row column positions match (Contact 49px, Stage 450px, Next activity 726px); no horizontal overflow. Today’s two-column layout was visually checked.
- Email review: 720px dialog with recipient and subject side by side, review/email-app controls on one row, and visible footer actions. Existing draft content remained intact. No data was saved and no email was opened or sent during this layout check.
- No browser console warnings or errors observed. JavaScript syntax, asset build and diff whitespace checks pass. No business logic changed; no new unit tests were added for these presentation-only changes.
- No phone optimization or phone QA was performed in this revision. Existing narrow-screen fallback rules were retained.
