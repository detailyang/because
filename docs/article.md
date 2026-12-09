# Why did we do it that way? Building Because, a decision memory that runs its model in the browser

**Category: #workplace-efficiency**

Every team has a decision that nobody can explain anymore. Ours was a queue. Somebody had removed Redis eighteen months earlier, the tests still passed, and when a new engineer asked why, the honest answer was "I think it was about memory pressure?" Three people spent an afternoon reconstructing a decision that took ten minutes to make.

That is the problem Because solves. It stores decisions the way a team actually needs them: the question, the options that were weighed, what each option bought and cost, who decided, and the date to look again. Then it answers plain-language questions about them — "why is the queue not Redis?" — and returns the reasoning instead of a link to a thread.

- Live app: https://because.amplify.app
- Code: https://github.com/detailyang/because
- Video: https://youtu.be/LtD2cYoqMlc

## What it does

Records are deliberately short. A decision has a question, context, two or three options with their trade-offs, an outcome, the consequences it commits you to, an owner, and a review date. The review date is the part most tools skip: a decision made for last year's constraints should not quietly keep running. Records whose review date has passed appear in a queue at the top of the workspace.

Search is the point. You ask the way you would ask a colleague, and the ranking is by meaning. "Do enterprise customers get single sign on?" finds a record that only ever says "SAML" and "identity provider". "Where is EU data stored?" finds the residency decision, which never uses the word "storage".

## The aha moment

The first version called a hosted embeddings API. It worked, and it made the app worse in three ways at once: a network round trip on every keystroke, a key to protect, and a per-query cost that turns a free product into a metered one.

The aha was that a 22 MB sentence model is small enough to ship *with the app*. The browser downloads it once, caches it, and runs it on the visitor's CPU. Now a record is embedded at write time, the vector is stored beside the row in Postgres, and a query is embedded locally and compared with cosine similarity. Nothing about a team's decision text ever leaves the device, there is no key to leak, and the marginal cost of a search is zero.

That decision forced a second, better one: the fallback. A model that fails to load should not take the product down with it, so ranking blends meaning with a lexical score and keeps working if the model never arrives. The badge in the header tells the truth about which mode you are in — "on-device search" or "keyword mode" — instead of pretending.

## A tip for other builders

Ship a guest mode before you ship a login. The demo workspace runs on seeded records with no account, and a visitor can record a decision immediately: it stays in `localStorage` and is labelled as a local draft. Signing in moves new records to Postgres. That one split removed the worst part of building a multi-user app — the login wall between a curious judge and the thing you want them to see — and it cost about forty lines.

## What I learned, and what I would do differently

The AWS Amplify Gen 3 backend was the least dramatic part, which is the compliment. One command added managed Postgres, email/password sign-in and a PostgREST data API; the schema is a SQL migration with grants, row-level security and four owner-scoped policies. A small script proves the model holds: one user writes a row, a second user and an anonymous client both read zero.

What I would do differently: install the backend *before* writing the client data layer. I built the workspace on `localStorage` first, and retrofitting a real data path — sessions, error states, optimistic updates — touched almost every component. The detour did produce the guest mode, but that was luck, not plan.

I would also budget the video earlier. Recording is where the honest gaps show up: the empty state nobody designed, the button that is off-screen on a laptop.

## What it costs to run

Zero at demo scale, on the Amplify Basic plan: 5 vCPU-hours of build and server compute, 1M CDN requests, 100 GB of transfer, 100 backend compute units per backend, and 2 GB of Postgres storage per month. The model is served from the app itself, so there is no inference bill; vectors live in the same row as the record, so there is no vector database. The first limit a real team would reach is build minutes, not search.

## Try it

Open https://because.amplify.app, press ⌘K, and ask why the queue is not Redis. Then record a decision your own team keeps re-arguing. If it is still there tomorrow, the product works.
