# CRM operating-cost estimate

November 9, 2026. USD. No development fee or maintenance labor payment to AI Garage is included, per the project instruction. These are planning allowances for vendor bills, not quotes.

| Monthly expense | Minimum viable | More automated |
| --- | ---: | ---: |
| Hosting, database and backups | $50–$75 | $100–$200 |
| AI and workflow services | $0–$15 | $20–$100 |
| Messaging and usage reserve | $0–$10 | $30–$100 |
| **Total per month** | **$50–$100** | **$150–$400** |
| **Total per year** | **$600–$1,200** | **$1,800–$4,800** |

## Assumptions

- A small team with modest attachment storage and low traffic.
- The minimum viable version has shared records, sign-in, contacts, recruiting, reminders, a limited CSV import, backups and a reviewed email handoff. It can use templates rather than paid AI.
- The more automated version adds email/calendar integration, intake and lead routing, AI drafts, follow-up rules, optional WhatsApp, an existing call-transcript feed and monitoring. Client-facing messages still go through your review.
- These historical scenarios count vendor charges only. Support and maintenance would need a separate agreement.
- Existing Google Workspace, Redtail, FMG, RingCentral and domain costs are outside these incremental totals. New licenses, taxes, paid lead generation, trading/custodian integrations, formal third-party security assessments and any specialist compliance-archiving service require separate pricing.
- No separate software setup fee is assumed. The first month's vendor charges begin when services start. We are estimating an AWS deployment as one possible production option, not requiring AWS access now.

## Basis and sources

1. **AWS Lightsail** lists a Small container at $15/month, an encrypted managed database at $30/month, its high-availability counterpart at $60/month, 100 GB object storage at $3/month and snapshots at $0.05/GB/month. A simple base example is $15 + $30 + $3 + (50 GB × $0.05) = **$50.50/month**. The $50–$75 range rounds that base and allows some headroom. The automated scenario allows a second app/worker, redundant database and more storage/monitoring. The smallest $15 database tier lacks encryption and is not the basis of this estimate. [AWS pricing](https://aws.amazon.com/lightsail/pricing/)
2. **Claude Sonnet 5.5** lists $2 per million input tokens and $10 per million output tokens. An illustrative 1,000 AI actions using 6,000 input and 1,000 output tokens each would cost **$22/month**. The allowance includes variable context, retries and workflow usage. The model is an example for budgeting, not a selected vendor. [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing)
3. **Twilio WhatsApp** charges $0.005 per inbound or outbound message plus Meta template fees. At 500 messages the Twilio handling portion is **$2.50** before Meta charges. The $30–$100 automated messaging/reserve line is a conservative allowance, not a quoted WhatsApp bill. Country, message category and usage change the total. [Twilio pricing](https://www.twilio.com/en-us/whatsapp/pricing)
4. **Google Workspace Business Starter** lists $7 per user/month with an annual commitment or $8.40 on a flexible plan. Three new Starter seats would add **$21 or $25.20/month**, but existing seats are assumed here. A different plan may be needed for your requirements. [Google pricing](https://knowledge.workspace.google.com/admin/billing/compare-flexible-and-annual-fixed-term-payment-plans)

Vendor list prices were checked November 9, 2026. The ranges above are our calculations and allowances based on these prices. Vendor pages do not quote this custom CRM.
