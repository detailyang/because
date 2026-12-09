import type { Decision } from "./types";

/**
 * Demo workspace: a fictional 14-person team called Lumen that sells a
 * scheduling product. The records are written the way a real team would write
 * them: the question, the options they weighed, what they chose, and when to
 * look again. Everything here is safe to ship publicly.
 */
export const seedDecisions: Decision[] = [
  {
    id: "dec_billing_postgres",
    question: "Postgres or DynamoDB for billing and invoices?",
    context:
      "Billing touches invoices, credit notes, usage rollups and tax lines. We need corrections to be atomic and the finance export has to join five tables. The team has run DynamoDB before, but never for money.",
    options: [
      {
        label: "DynamoDB with a ledger table",
        pros: "Scales without thinking, cheap at low volume, no migrations.",
        cons: "No multi-row transactions across entities in our access pattern, painful ad-hoc reporting, every report becomes a Lambda.",
      },
      {
        label: "Postgres on Amplify backend",
        pros: "Transactions, constraints, joins for finance, one connection to reason about.",
        cons: "We own migrations, and a bad migration can lock a table.",
      },
    ],
    outcome:
      "Postgres. Money needs constraints and a join, and the reporting questions finance asks are not predictable enough to pre-model. Amplify's managed Postgres removes the operational work we were actually afraid of.",
    consequences:
      "Every schema change goes through a reviewed migration. If invoice volume ever passes ~5M rows we revisit partitioning rather than the engine.",
    owner: "Ada",
    decidedOn: "2026-04-14",
    reviewOn: "2027-04-14",
    tags: ["backend", "data", "billing"],
    status: "active",
    createdAt: "2026-04-14T09:12:00.000Z",
    demo: true,
  },
  {
    id: "dec_queue_redis",
    question: "Why did we drop Redis from the job queue?",
    context:
      "We ran BullMQ on managed Redis for reminders and invoice retries. Two incidents in one quarter came from memory pressure, not from our code, and we were paying for a second datastore to babysit.",
    options: [
      {
        label: "Keep managed Redis",
        pros: "Familiar, dashboards exist, sub-millisecond latency.",
        cons: "Another datastore to secure, back up and pay for; we never needed sub-millisecond.",
      },
      {
        label: "Postgres queue with SKIP LOCKED",
        pros: "One datastore, jobs join user rows, retries visible in SQL.",
        cons: "Throughput ceiling around a few thousand jobs per second.",
      },
    ],
    outcome:
      "Moved the queue into Postgres using SKIP LOCKED and a small worker. Peak load is 40 jobs/second, two orders of magnitude below the ceiling. Removed the Redis cluster and its backup policy.",
    consequences:
      "If we ever need fan-out beyond ~2k jobs/second, we add a broker for that path only, not globally.",
    owner: "Marco",
    decidedOn: "2026-02-03",
    reviewOn: "2027-02-03",
    tags: ["infrastructure", "cost"],
    status: "active",
    createdAt: "2026-02-03T16:40:00.000Z",
    demo: true,
  },
  {
    id: "dec_sso_launch",
    question: "Do we ship SAML SSO at launch?",
    context:
      "Fourteen prospects in the pipeline, two asked for SAML before signing. Our champion at one of them is an IT admin who will not approve a tool without it.",
    options: [
      {
        label: "Ship SSO before GA",
        pros: "Unblocks the two enterprise deals.",
        cons: "Three to four weeks of work plus per-IdP testing, and it delays the calendar sync everyone else needs.",
      },
      {
        label: "Defer, revisit after 20 paying customers",
        pros: "Keeps launch scope focused on the core loop.",
        cons: "Those two deals wait, and one may not wait.",
      },
    ],
    outcome:
      "Deferred behind a written commitment: we revisit when we have 20 paying customers or when SAML blocks a third deal, whichever comes first. Sales has the paragraph to send.",
    consequences:
      "If a third prospect asks, this decision is reopened rather than re-argued from scratch.",
    owner: "Priya",
    decidedOn: "2026-05-22",
    reviewOn: "2026-11-22",
    tags: ["product", "enterprise", "auth"],
    status: "revisit",
    createdAt: "2026-05-22T11:05:00.000Z",
    demo: true,
  },
  {
    id: "dec_pricing_model",
    question: "Seat-based or usage-based pricing?",
    context:
      "Seat pricing is easy to explain but punishes teams that invite viewers. Usage pricing matches value but makes the first invoice a surprise. We interviewed 11 customers about how they budget.",
    options: [
      {
        label: "Pure seat pricing",
        pros: "Predictable, one number on the page, simple invoicing.",
        cons: "Customers hide viewers; expansion stalls.",
      },
      {
        label: "Seats plus usage overage",
        pros: "Pays for heavy scheduling, keeps entry price low.",
        cons: "Needs a usage meter we trust and a clear overage warning.",
      },
    ],
    outcome:
      "Hybrid: $12 per editor seat, viewers free, overage only above 10,000 scheduled events per month with a hard spend cap in the UI. Chosen because the overage never surprises anyone who reads the cap.",
    consequences:
      "The meter is now a product surface: it must be correct to the event, and we alert at 80% of the cap.",
    owner: "Ada",
    decidedOn: "2026-06-09",
    reviewOn: "2027-01-09",
    tags: ["pricing", "growth"],
    status: "active",
    createdAt: "2026-06-09T08:30:00.000Z",
    demo: true,
  },
  {
    id: "dec_nextjs",
    question: "Next.js or a client-side SPA?",
    context:
      "Half of our traffic lands on public booking pages and template galleries. Those pages need to be indexable and fast on a phone with a cold cache.",
    options: [
      {
        label: "Single-page app with a CDN",
        pros: "Simplest mental model, one deploy artifact.",
        cons: "Client-rendered public pages, worse first paint, SEO workarounds.",
      },
      {
        label: "Next.js with server rendering",
        pros: "Public pages render on the server, streaming for the app shell, one framework.",
        cons: "Two rendering models to keep straight.",
      },
    ],
    outcome:
      "Next.js. Public pages are server-rendered, the signed-in app is a client island, and we accept the extra concept for indexable booking pages.",
    owner: "Marco",
    decidedOn: "2026-01-19",
    reviewOn: null,
    tags: ["frontend", "architecture"],
    status: "active",
    createdAt: "2026-01-19T14:00:00.000Z",
    demo: true,
  },
  {
    id: "dec_leave_vercel",
    question: "Why did we move hosting off Vercel?",
    context:
      "At 40k monthly visits the bill crossed $310 for a product with no revenue yet. Most of the cost was image optimization and function invocations on the same routes we now cache.",
    options: [
      {
        label: "Stay and tune",
        pros: "No migration, best-in-class DX.",
        cons: "Usage pricing keeps the bill a moving target as traffic grows.",
      },
      {
        label: "Amplify flat plan",
        pros: "$0 basic plan while we are pre-revenue, then a predictable monthly number, Postgres and auth in the same account.",
        cons: "Fewer edge primitives; we lose some preview ergonomics.",
      },
    ],
    outcome:
      "Moved to AWS Amplify. Hosting, the Postgres backend and sign-in live in one account, and the plan is flat instead of metered per invocation.",
    consequences:
      "We give up per-request edge middleware tricks; anything that needs them becomes a small integration instead.",
    owner: "Ada",
    decidedOn: "2026-03-02",
    reviewOn: "2026-12-02",
    tags: ["infrastructure", "cost", "hosting"],
    status: "active",
    createdAt: "2026-03-02T10:20:00.000Z",
    demo: true,
  },
  {
    id: "dec_design_system",
    question: "Build our own components or use Radix primitives?",
    context:
      "Two engineers, a design contractor, and eleven screens to ship. Accessibility bugs in the date picker were the top support complaint last quarter.",
    options: [
      {
        label: "Own component library",
        pros: "Total control of look and behavior.",
        cons: "Weeks on focus traps and keyboard handling we are not good at yet.",
      },
      {
        label: "Radix primitives plus our tokens",
        pros: "Accessibility handled, we keep the visual identity.",
        cons: "A dependency with its own release cadence.",
      },
    ],
    outcome:
      "Radix primitives, our tokens on top. The look stays ours; the keyboard behavior is not something a two-person team should re-derive.",
    owner: "Priya",
    decidedOn: "2026-02-17",
    reviewOn: null,
    tags: ["design", "frontend"],
    status: "active",
    createdAt: "2026-02-17T12:00:00.000Z",
    demo: true,
  },
  {
    id: "dec_kill_mobile",
    question: "Why did we stop the mobile app in Q3?",
    context:
      "The React Native app was 4% of sessions but 30% of maintenance. Every calendar API change shipped twice, and the app store review cycle slowed fixes by days.",
    options: [
      {
        label: "Keep investing in native",
        pros: "Push notifications are a real advantage for reminders.",
        cons: "Split focus, slower fixes, two release trains.",
      },
      {
        label: "Pause, invest in a fast PWA",
        pros: "One codebase, instant fixes, installable.",
        cons: "Weaker push; iOS background limits.",
      },
    ],
    outcome:
      "Paused native development, shipped an installable web app with offline read. Reminders moved to email plus web push where supported.",
    consequences:
      "If reminders become the growth loop, native comes back for that feature only, not as a full app.",
    owner: "Marco",
    decidedOn: "2026-07-28",
    reviewOn: "2027-07-28",
    tags: ["product", "mobile", "strategy"],
    status: "active",
    createdAt: "2026-07-28T17:15:00.000Z",
    demo: true,
  },
  {
    id: "dec_eu_residency",
    question: "Do we offer EU data residency?",
    context:
      "Two EU prospects asked where data is stored. Our database runs in one US region and the DPA we sign says so plainly.",
    options: [
      {
        label: "Single US region, disclose it",
        pros: "No duplicate infrastructure, one schema to migrate.",
        cons: "Loses deals that require in-region storage.",
      },
      {
        label: "EU region for EU customers",
        pros: "Removes the objection entirely.",
        cons: "Two backends, two migration paths, per-region support.",
      },
    ],
    outcome:
      "Single region for now, disclosed in the DPA and the security page. Revisit at five EU customers or the first deal lost specifically to residency.",
    consequences:
      "The schema stays region-agnostic on purpose: no cross-region foreign keys, no region-specific columns.",
    owner: "Priya",
    decidedOn: "2026-08-12",
    reviewOn: "2027-02-12",
    tags: ["compliance", "infrastructure"],
    status: "active",
    createdAt: "2026-08-12T09:45:00.000Z",
    demo: true,
  },
];

export const demoQueries = [
  "why is the queue not Redis?",
  "do enterprise customers get SSO?",
  "where is EU customer data stored?",
  "how do we charge for heavy usage?",
  "why did we leave Vercel?",
];
