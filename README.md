# Because

**Decision memory for teams that ship.**

Because keeps the reasoning behind a team's decisions — the question, the options you weighed, what you chose, and the date to look again — and answers plain-language questions about them in milliseconds.

> "Why did we drop Redis?" → the record, the trade-off, the owner, and the day it should be revisited.

Built for the AWS Amplify **Amplify Your Ideas** competition. Category: **#workplace-efficiency**.

- Live app: https://because.amplify.app
- Preview: https://preview-gt37--because.amplify.app
- Demo video: https://youtu.be/LtD2cYoqMlc
- Builder Center project: https://builder.aws.com/project/3NEvYSMod45gEI7uMtPQu2HS1fc
- Demo workspace: `/workspace` (no sign-up, fictional data)
- License: MIT

## The problem

A decision is easy to make and expensive to remember. Six months later the reasoning lives in a thread nobody can find, in a call nobody recorded, or in the head of the person who has already left. New teammates re-litigate settled questions, and old decisions keep running on constraints that no longer exist.

Documents do not fix this. They are too long to write and too vague to trust. A decision record is short by design: what was asked, what was weighed, what was chosen, and when to look again.

## What the app does

| Surface | Behaviour |
| --- | --- |
| Ask | Type a question the way a colleague would ask it. Results are ranked by meaning, not keywords. |
| Record | A form that fits in one screen: question, context, two or three options with what each buys and costs, the outcome, consequences, owner, review date, tags. |
| Review queue | Records whose review date has passed surface first, so a decision made for last year's constraints gets a second look. |
| Detail | The full reasoning, including options that lost — the part most tools throw away. |

Nine fictional records for a scheduling startup ("Lumen") ship with the app so a visitor can try search before writing anything.

## Architecture

```
browser
  ├── Next.js 16 (App Router) UI
  ├── @huggingface/transformers 4 → Xenova/all-MiniLM-L6-v2, 22 MB, q8, WASM
  │     └── embeddings computed in the tab, one vector per record
  ├── guest drafts in localStorage (try before signing up)
  └── @aws-amplifygen3/backend-client-js when signed in
AWS Amplify Gen 3 (amplify.jsonc)
  ├── managed hosting + CDN (Basic plan, $0)
  └── managed Postgres + Better Auth + PostgREST data API
        ├── one row per decision, owner_id = auth.uid()
        ├── row-level security: each user reads only their own rows
        └── anon may read a row only when a share slug is set
```

**Search is hybrid.** A record's vector is computed once, when it is written, and stored beside it. A query is embedded locally and compared with cosine similarity; a lexical score is blended in so exact terms ("SSO", "SAML") still win when they should. If the model cannot load — an old browser, a blocked request — the app falls back to keyword ranking instead of failing.

**Nothing leaves the device.** The model is served from `public/models`, the WASM runtime from `public/ort`. There is no inference API, no key, and no third-party request at query time. Records themselves live in your Postgres database, scoped by row-level security; the browser never sends text to a model provider.

**Guest mode is real.** A visitor can record decisions before signing in; those drafts stay in `localStorage` and are labelled as local. Signing in switches new records to Postgres, so a demo never starts with a login wall.

## Run it locally

Requirements: Node.js 22.12+.

```bash
npm install
npm run dev      # http://localhost:3000 — guest mode, no backend needed
npm run build    # production build
```

The app reads two build-time variables when a backend exists: `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` (both inlined by `next.config.ts`; the key only grants the `anon` role). Without them the app runs in guest mode, which is what `npm run dev` does by default.

To run the backend locally, start Docker (or Finch) and use `aws amplifygen3 local run`; the stack applies `migrations/` and injects both variables. **Reset demo data** restores the nine seed records.

The row-level security model is checked against a deployed backend by `scripts/check-rls.mjs`: user A writes a row, user B and an anonymous client must both see zero.

## Deploy on AWS Amplify (Gen 3)

```bash
# AWS CLI v2.35+ and credentials (aws login)
aws amplifygen3 deploy                # preview environment
aws amplifygen3 deploy -e production  # production environment
```

`amplify.jsonc` is committed: it holds the app name and the build settings (`npm ci`, then the Next.js adapter). Amplify detects the framework and writes the output to `.amplify/`. Build output, `.secrets/` and `amplify.local.json` are ignored.

## Cost

Demo scale runs at **$0/month**:

| Component | Allowance | Cost |
| --- | --- | --- |
| Amplify Basic plan | 5 vCPU-hours, 1M CDN requests, 100 GB transfer | $0 |
| Postgres + auth (planned backend) | 100 BCU-hours per backend, 2 GB storage | $0 |
| Embedding model | self-hosted, 22 MB | $0 |
| Inference API | none | $0 |

The first limit a real team would reach is build minutes, not search: the model runs on the visitor's CPU.

## Project layout

```
src/app/page.tsx            landing page
src/app/workspace/page.tsx  ask, record, review queue, detail
src/components/             form, pills, highlighting
src/lib/search.ts           model loading, embeddings, hybrid ranking
src/lib/store.ts            workspace persistence, review dates
src/lib/seed.ts             the nine fictional records
public/models/              22 MB sentence model (q8 ONNX)
public/ort/                 ONNX runtime WASM
```

## License

MIT — see [LICENSE](LICENSE).
