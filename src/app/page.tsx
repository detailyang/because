import Link from "next/link";

const steps = [
  {
    n: "01",
    title: "Record it in twenty seconds",
    body: "The question, the options you actually weighed, what you chose, and the date to look again. Short enough that people do it.",
  },
  {
    n: "02",
    title: "Ask the way you'd ask a colleague",
    body: "“Why did we drop Redis?” or “Where is EU data stored?” The answer arrives with the options and the owner, not a link to a Slack thread.",
  },
  {
    n: "03",
    title: "Revisit before it rots",
    body: "Every record carries a review date. The workspace surfaces the ones that are due, so a decision made for last year's constraints gets a second look.",
  },
];

const costs = [
  ["Amplify hosting + Postgres + auth", "Basic plan, 5 vCPU-hours, 1M requests", "$0"],
  ["Embedding model", "22 MB, served from the app, runs in the browser", "$0"],
  ["Vector store", "Vectors live in the same Postgres row", "$0"],
  ["Model API calls", "None. No third-party inference at all", "$0"],
];

export default function Landing() {
  return (
    <div className="flex-1">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-serif text-xl tracking-tight">because</span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:inline">
              decision memory
            </span>
          </Link>
          <nav className="flex items-center gap-5 text-sm text-muted">
            <a href="#how" className="hidden hover:text-ink sm:inline">
              How it works
            </a>
            <a href="#cost" className="hidden hover:text-ink sm:inline">
              Cost
            </a>
            <Link
              href="/workspace"
              className="rounded-md bg-ink px-3.5 py-2 text-sm font-medium text-paper transition hover:opacity-90"
            >
              Open the workspace
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="flex flex-col justify-center">
            <p className="label">Decision memory · Amplify Gen 3</p>
            <h1 className="mt-4 text-[2.6rem] leading-[1.05] sm:text-6xl">
              Why did we
              <br />
              do it that way?
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Because keeps the reasoning behind your team&apos;s decisions. Not the meeting, not the thread — the
              question, the options you weighed, what you chose, and the day to look again. Ask in plain language and
              get the answer in milliseconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/workspace"
                className="rounded-md bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:opacity-90"
              >
                Try the demo workspace
              </Link>
              <a
                href="#how"
                className="rounded-md border border-line-strong px-5 py-3 text-sm font-medium transition hover:bg-surface"
              >
                See how it works
              </a>
            </div>
            <p className="mt-4 text-xs text-muted">
              No sign-up. Search runs on your device — the demo data is fictional and safe to break.
            </p>
          </div>

          <div className="relative">
            <div className="card p-5 shadow-[0_18px_50px_-30px_rgba(25,21,18,0.45)]">
              <div className="flex items-center gap-2 border-b border-line pb-3">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="label">ask</span>
                <span className="ml-auto font-mono text-[11px] text-muted">⌘K</span>
              </div>
              <p className="mt-4 font-serif text-xl">why did we drop Redis?</p>
              <p className="mt-1 text-xs text-muted">4 results · ranked on your device</p>

              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-line bg-paper p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Why did we drop Redis from the job queue?</p>
                    <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent">
                      0.81 meaning
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Moved the queue into Postgres using <mark>SKIP LOCKED</mark>. Peak load is 40 jobs/second, two
                    orders of magnitude below the ceiling.
                  </p>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                    Marco · Feb 3, 2026 · #infrastructure #cost
                  </p>
                </div>
                <div className="rounded-lg border border-line bg-paper p-3.5 opacity-70">
                  <p className="text-sm font-medium">Postgres or DynamoDB for billing and invoices?</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">Ada · Apr 14, 2026</p>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              22 MB model · no API key · works offline after first load
            </p>
          </div>
        </section>

        <section className="border-y border-line bg-surface/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-3">
            {[
              ["The reasoning leaves with the person", "Tacit decisions live in heads, threads and calls. Six months later nobody can defend the choice — or safely change it."],
              ["Re-litigating costs more than deciding", "The same argument returns with half the context. New hires ask why; the answer was never written down."],
              ["Decisions rot in place", "A choice made for last year's constraints keeps running. Nothing schedules a second look."],
            ].map(([title, body]) => (
              <div key={title}>
                <h3 className="text-lg">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <p className="label">How it works</p>
          <h2 className="mt-3 max-w-2xl text-3xl sm:text-4xl">
            A record short enough to write, precise enough to trust.
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {steps.map((step) => (
              <div key={step.n} className="card p-6">
                <span className="font-mono text-xs text-accent">{step.n}</span>
                <h3 className="mt-3 text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-surface/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="label">Private by design</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">The search model ships with the app.</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Records are embedded by a 22&nbsp;MB sentence model that runs inside your browser tab. The vectors live
                in your own Postgres row, and the query never leaves the device. There is no inference API to bill, no
                key to leak, and no third party in the path.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                If the model cannot load, search degrades to keyword ranking instead of failing — a deliberate
                fallback, not an error page.
              </p>
            </div>
            <div className="card p-6">
              <ol className="space-y-4 text-sm">
                {[
                  ["Write", "The browser embeds the record once and saves the vector beside it."],
                  ["Ask", "Your question is embedded locally and compared with cosine similarity."],
                  ["Rank", "Meaning and wording are blended, so “SSO” finds “SAML identity provider”."],
                  ["Share", "Row-level security keeps workspaces apart; a row can opt into a public page."],
                ].map(([k, v], i) => (
                  <li key={k} className="flex gap-4">
                    <span className="mt-0.5 font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="font-medium">{k}.</span> <span className="text-muted">{v}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="cost" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <p className="label">What it costs to run</p>
          <h2 className="mt-3 text-3xl sm:text-4xl">Zero at demo scale, and honest about when that changes.</h2>
          <div className="card mt-8 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface">
                <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-5 py-3 font-normal">Component</th>
                  <th className="hidden px-5 py-3 font-normal sm:table-cell">What it is</th>
                  <th className="px-5 py-3 text-right font-normal">Monthly</th>
                </tr>
              </thead>
              <tbody>
                {costs.map(([name, detail, price]) => (
                  <tr key={name} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5 font-medium">{name}</td>
                    <td className="hidden px-5 py-3.5 text-muted sm:table-cell">{detail}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-ok">{price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            The free Basic plan covers 5 vCPU-hours of build and server compute, 1M CDN requests, 100 GB of transfer
            and 2 GB of database storage per month. A demo workspace with a few hundred decisions uses a fraction of
            that. The first thing to outgrow is build minutes, not search.
          </p>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl">Start with the demo, keep what you write.</h2>
              <p className="mt-1 text-sm text-muted">
                Nine fictional decisions are loaded. Add your own and the search model re-ranks them immediately.
              </p>
            </div>
            <Link
              href="/workspace"
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:opacity-90"
            >
              Open the workspace →
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Because — built for the AWS Amplify <span className="text-ink">Amplify Your Ideas</span> competition ·
            #workplace-efficiency
          </p>
          <div className="flex gap-4">
            <a href="https://github.com" className="hover:text-ink">
              GitHub
            </a>
            <a href="https://builder.aws.com" className="hover:text-ink">
              Builder Center
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
