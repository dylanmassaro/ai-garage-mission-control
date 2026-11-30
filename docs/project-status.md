# Project status and handoff

| Date in 2026 | CRM milestone |
| --- | --- |
| November 2–9 | The first prototype demonstrated relationship records, advisor recruiting, client leads, referrals and template-based follow-up. Later iterations added conversation outcomes, list sorting, reviewed email handoff and a laptop dashboard. |
| November 11 | Ed reviewed the demo and requested Mission Control, a compact daily view with tasks, a calendar, distinct projects, individual accounts and team communication. |
| November 14 | The prototype added projects, internal tasks, assignment and completion alerts, local team threads, automatic seen status, explicit readiness and selective task cancellation when an opportunity closes. |
| November 15 | The first written landing-page brief added the five business areas, per-user calendar, client control centers and owner-only oversight. |
| November 17 | The public review demo reached version 11. Weekly and monthly calendars show meetings and deadlines together. |

## Current handoff

The static app, editable source, build script and regression suite are in [crm-demo](../crm-demo/). The dated test history includes desktop and mobile layout observations, browser persistence, undo, assignment, draft review and opportunity closure. [Validation history](../crm-demo/VALIDATION.md)

A proposed finishing pass would align the home layout with the brief, reuse Projects and Opportunities where appropriate, fix defects in those workflows and walk through the result with the team. The remaining page designs, current tool inventory, priorities and acceptance criteria still need confirmation. Individual accounts and genuine shared use were requested and remain open.

## Decisions for a shared deployment

Agree who can see and change each type of record, how a task moves between two people, which calendar is authoritative and who will operate the service. Verify access isolation on separate devices, simultaneous edits, backup restoration and failure handling before using real records. Google Calendar read access, reviewed email handoff and shortcuts to existing systems can be scoped independently. [Shared pilot options](pilot-options.md)

## Validation

Run `npm run check`, `npm test` and `npm run build` in `crm-demo/`. To review the calendar, create an internal task and a meeting on the same date. For a handoff, assign a task to a different demo identity, switch to that identity, open the task and complete it. Switch back to see the completion update. These steps exercise both sides of the local simulation.
