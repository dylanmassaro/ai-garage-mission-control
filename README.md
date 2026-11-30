# Mission Control for Ed Haro

A financial-services CRM prototype built by Chapman’s AI Garage. Mission Control puts the day’s appointments, tasks and active projects on one screen. The demo includes fictional client households, advisor candidates and prospective clients. Changes stay in the current browser. [Open the interactive demo](https://ed-haro-personal-crm.dylanmassaro13.chatgpt.site)

## Run locally

Use Node.js with npm and Python 3. The app has no package dependencies.

```sh
cd crm-demo
npm run check
npm test
npm run build
npm start
```

Open **http://127.0.0.1:4173**. Edit the source files in `crm-demo/dist/` and run the build command to refresh the versioned assets. Use the three-minute walkthrough to try a client check-in, a referral and an advisor follow-up. [Walkthrough and file guide](crm-demo/README.md)

## Project materials

| Material | Contents |
| --- | --- |
| [Design brief](design-brief/) | Landing-page specification, dashboard sketch and two logo variants |
| [Requirements](docs/requirements.md) | Requested workflows alongside what the prototype implements |
| [Project status](docs/project-status.md) | Milestones, handoff and remaining decisions |
| [Design notes](crm-demo/DESIGN.md) and [validation history](crm-demo/VALIDATION.md) | Interaction design and dated verification notes |
| [Presentations](presentations/) and [screenshots](screenshots/) | Public copies of the pilot discussion and operating-cost decks, presenter notes and screenshots across prototype iterations |
| [Pilot options](docs/pilot-options.md), [operating costs](docs/operating-costs.md) and [Redtail comparison](docs/redtail-comparison.md) | Proposed scope and historical planning assumptions |

Use fictional information in this demo. The identity switch simulates different team members. Real logins, shared records and live provider integrations are still open work.
