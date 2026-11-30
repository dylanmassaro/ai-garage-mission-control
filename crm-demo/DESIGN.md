# Simplified CRM design

## Current simplification decisions — November 14, 2026

This section supersedes conflicting interface/behavior descriptions in the historical design notes below. Dylan authorized this local pass following the requirements audit; detailed acceptance by Ed remains open.

- Product identity: Mission Control in regular-weight Charter, with Georgia/serif fallbacks, MC monogram, smaller Ed Haro attribution and Avenir/system working text.
- Navigation: Home, Tasks, Projects, Contacts, Opportunities, Team. Home is the daily overview; Tasks is the full due/upcoming/completed queue. Existing view IDs and sort keys remain.
- Weekly and monthly calendars show meetings and task deadlines together from November 17 onward. Keep empty states honest and task counts independent.
- Use automatic Seen in demo when the current assignee opens task details. Remove the acknowledgment action; retain prior acknowledgment data. Mark read dismisses alerts without claiming task opening.
- Bell/chime: new current assignments, direct messages and completion of work assigned by the recipient. Routine edits/cancellations/reassignment-away events remain in All activity. Group messages retain thread unread counts.
- Qualification prompts remain visible, with a separate team-selected readiness field. Do not infer readiness from four checks. Project progress uses “completed of total tasks,” not percentage effort.
- Closure: optional unchecked task-cancellation choices and optional draft archiving. Complete the activity for the actual conversation; preserve other tasks by default, including their queue visibility and editing. Keep unarchived drafts accessible and pause email handoff while closed.

See [acceptance checks](../docs/project-status.md) and [verification](VALIDATION.md). The following notes record earlier design iterations, including now-superseded automatic acknowledgment/cancellation assumptions.

**Provenance:** This file specifies our implementation/design choices. It is not a client-authored specification. The [request/prototype audit](../docs/requirements.md) identifies which goals came from Ed and which details came from Dylan or the prototype. Treat the detailed UI and workflow choices below as local review defaults until confirmed.

## Team messaging and task updates — local prototype

Continue navy #16324b, white #ffffff, pale blue #f4f7fa, teal #28796c and muted brass #ad8142. Use the existing Avenir/system working type (13–15px) and Georgia wordmark. The Team view uses a left conversation rail, a chronological message area and a visible composer. Notifications use a readable activity list with task actions; a small teal unread count in the header is the primary attention cue. No presence dots or fake delivery indicators.

```
Header: [existing destinations + Team] [Demo as] [unread bell]
Team:   [Everyone / Chris / Stephanie] [conversation + composer]
Updates:[local events, task links, acknowledgment] [chime preference]
```

Keep the local-only boundary prominent. Demo identities are a way to exercise both sides in one browser, not authentication. Opening a conversation marks it read for that demo member. Task notification read state is distinct from explicit acknowledgment of the current assignment. Direct/group messages, assignment/update/completion alerts and an optional chime are provisional interaction choices for Dylan's review; real delivery and Ed's final requirements remain separate.

Sound is off by default. With the preference enabled, switching into a demo member with new unread updates plays one short local chime; a manual Test chime control makes the sound reviewable. No system notification permission or background messaging is requested. Preserve the laptop-first targets and existing task/project/contact surfaces.

## Projects and task details — local prototype

Extend the existing Mission Control direction with a distinct Projects destination and a compact project list between daily work and the larger calendar. Projects use the existing muted brass folder symbol; task completion retains teal. Keep navy #16324b for primary text/actions, white #ffffff for work surfaces, pale blue #f4f7fa for the page, teal #28796c for completion, and brass #ad8142 for project identity. Retain Georgia for the Ed Haro wordmark and Avenir/system sans for working text, with 26px detail titles and 13–15px body text.

The reviewable flow is left aligned and uses the existing detail drawer pattern:

```
Dashboard: [seven-day agenda | current tasks]
           [active projects / open details]
           [larger calendar]
Projects:  [name + task counts | owner | status | target]
Details:   [title, owner/date, notes, links, actions]
```

A plain list shows how larger plans connect to individual tasks. It avoids introducing another pipeline board or copying opportunity stages. Add a fifth navigation item for Projects because Dylan explicitly requested a distinct project prototype; the prior four-destination constraint described the earlier slice. Task titles and calendar entries open task details, with contact/project links inside. Internal tasks have no conversation action. Separate project status from task completion, and retain cancelled/completed task history. Project fields and the three statuses are local prototype choices pending Ed's brief, not confirmed business rules.

## Mission Control layout — local November 14 revision

Purpose: answer “what do I need to do today?” immediately. Preserve Ed's navy/teal palette; the project prototype adds a fifth destination. Use a quiet date/name heading, a shared owner selector and one Add task action. The teal border identifies the current-work panel; date cells and overdue labels provide the remaining emphasis. At laptop widths, align task actions beside the subject to reduce vertical space. The larger calendar belongs below the compact working pair, with a clear selected date and contact links.

Task deadlines and meetings use distinct labels; the calendar remains based on saved CRM activities and the fixed demo day. Team totals and pending drafts state their scope. This local layout is Dylan-authorized review work, pending Ed's consolidated brief; it does not imply shared logins, real task delivery/receipt or connected calendars. The Team prototype above demonstrates explicit local acknowledgment only. The project prototype is described above.

Keep the existing harbor navy (#16324b), white (#ffffff), pale blue (#f4f7fa), teal (#28796c), and muted brass (#ad8142). Retain the EH monogram and Georgia heading with an Avenir/system sans interface. Increase working text to 13–15px.

Use six quiet top-level choices: Dashboard, Today, Projects, Contacts, Opportunities, Team. Mission Control is the home page and leads with daily work; Today remains the full action queue. Today leads with one next activity, a short remaining queue, and a compact record of work handled automatically. Contacts is a searchable directory. Opportunities combines prospects and advisor recruiting in one list with a type filter. History, referrals, drafts, and qualification are inside the person record.

Layout: laptop-first working space, targeting 1366×768 and 1440×900. Use up to 1480px of page width, readable 13–14px working text, persistent top navigation, and compact rows. No decorative financial charts, dense board columns, or standalone writing workspace.

Mark done completes only the selected task. The separate Record conversation action (Finish conversation in contact details) handles an actual conversation: one outcome and an optional note trigger the relevant task completion, history update, next follow-up, and draft preparation. A referral creates or reuses the person, connects the introduction, schedules the follow-up, and prepares the thank-you. Everything can be undone immediately. External email messages stay drafts until reviewed; Team posts remain local prototype records. The email handoff opens the user’s email app for the final Send action; the CRM never sends automatically.

Review against the complaint: merely moving seven tabs into a menu would preserve the complexity. Actions remain anchored to the person or conversation, with Dashboard shortcuts into those same workflows. Automation is rule-based and real within the browser-local demo, not a claim of background agents or connected services. Existing saved records must migrate without data loss.

Use Redtail-familiar terminology throughout: Today and Things to do today; contact records with Contact overview, Personal notes, Activities, Relationships & referrals, and Notes & history; Opportunities with Contact, Stage, and Next activity columns. Page headings are plain sans serif labels instead of editorial slogans. Keep Ed’s branding, six primary choices, and existing automation behavior. Contact drawers keep details together without another tab bar.

Conversation outcomes use a single dropdown with context-appropriate options. Additional fields are conditional: one follow-up date, plus optional time for a meeting. Preview the actual effects before saving. Differentiate missed attempts, completed conversations, and note-only records. Closing an opportunity stops outstanding work without deleting the contact; keep closed opportunities in a collapsed section and offer explicit reopening. On laptop screens, widen dialogs and keep their header and action buttons visible while the body scrolls.

Lists use one compact Sort menu per screen. Keep filtering and sorting independent, preserve overdue/upcoming and active/closed groups, and remember each view’s preference in browser storage. Show the selected sorting value when it is not already in the row; avoid extra permanent columns or tabs.

Dashboard leads with a seven-day CRM agenda beside due/overdue tasks, then a navigable month calendar with selected-day details. Four metric cards, advisor stages, pending email drafts and connections follow the working area. Keep calendar and settings within their existing surfaces; Team is the separately authorized messaging/notification destination. Source labels keep CRM activity distinct from Google Calendar and drafts distinct from inbox messages. Disconnected accounts remain visibly disconnected; setup details explain future capabilities without fake OAuth buttons or status toggles. On laptops, put the agenda and current tasks side by side. Keep recruiting and emails together below the larger calendar and practice totals. Keep four metric cards in one row. Connection status uses compact horizontal cards; fuller explanations remain in the existing setup dialogs. Do not prioritize phone-specific design or phone QA.

The user explicitly prioritizes laptops. Main layout and validation should use 1366×768 and 1440×900. Reduce excess vertical whitespace without shrinking working text. Contacts and Opportunities keep searchable, sortable list rows with more visible records. Keep list controls and primary navigation available during scrolling. Email review uses a wider dialog with recipient and subject side by side and review/email-app controls on one row. Existing narrow-screen fallback CSS is retained but is not the design target.
