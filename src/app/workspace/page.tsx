"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthDialog } from "@/components/AuthDialog";
import { DecisionForm, type DraftDecision } from "@/components/DecisionForm";
import { Highlight, ScorePill, StatusPill, Tag } from "@/components/bits";
import { decisionText, getEmbedder, missingEmbeddings, rank } from "@/lib/search";
import { currentUser, insertRemoteDecision, listRemoteDecisions, signOut, type SessionUser } from "@/lib/backend";
import { dueForReview, formatDate, loadDecisions, newDecisionId, resetWorkspace, saveDecisions } from "@/lib/store";
import type { Decision, Ranked } from "@/lib/types";

type ModelState = "loading" | "ready" | "unavailable";

export default function Workspace() {
  const [localDecisions, setLocalDecisions] = useState<Decision[]>([]);
  const [remoteDecisions, setRemoteDecisions] = useState<Decision[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [saveNote, setSaveNote] = useState("");
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Ranked[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [model, setModel] = useState<ModelState>("loading");
  const [embedded, setEmbedded] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);
  const [searching, setSearching] = useState(false);

  const embedRef = useRef<Awaited<ReturnType<typeof getEmbedder>>>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const decisions = useMemo(() => {
    const seen = new Set<string>();
    return [...remoteDecisions, ...localDecisions].filter((decision) => {
      if (seen.has(decision.id)) return false;
      seen.add(decision.id);
      return true;
    });
  }, [remoteDecisions, localDecisions]);

  const stateRef = useRef<Decision[]>([]);
  stateRef.current = decisions;

  useEffect(() => {
    const stored = loadDecisions();
    setLocalDecisions(stored);
    setEmbedded(stored.filter((decision) => decision.embedding?.length).length);
    setReady(true);

    void (async () => {
      const sessionUser = await currentUser();
      if (!sessionUser) return;
      setUser(sessionUser);
      const rows = await listRemoteDecisions();
      setRemoteDecisions(rows);
    })();

    let cancelled = false;
    (async () => {
      const embed = await getEmbedder();
      if (cancelled) return;
      embedRef.current = embed;
      if (!embed) {
        setModel("unavailable");
        return;
      }
      setModel("ready");

      for (const decision of missingEmbeddings(stateRef.current)) {
        if (cancelled) return;
        try {
          const [vector] = await embed([decisionText(decision)]);
          if (cancelled) return;
          setLocalDecisions((current) => {
            const next = current.map((item) =>
              item.id === decision.id ? { ...item, embedding: vector } : item,
            );
            saveDecisions(next);
            return next;
          });
          setEmbedded((count) => count + 1);
        } catch (error) {
          console.warn("[because] could not embed record", decision.id, error);
          break;
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
        searchInput.current?.select();
      }
      if (event.key === "Escape" && !composerOpen) {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [composerOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const embed = embedRef.current;
      let vector: number[] | null = null;
      if (embed) {
        try {
          const [computed] = await embed([trimmed]);
          vector = computed;
        } catch {
          vector = null;
        }
      }
      if (cancelled) return;
      const ranked = rank(stateRef.current, trimmed, vector);
      setResults(ranked);
      setSelectedId((current) => (current && ranked.some((row) => row.decision.id === current) ? current : ranked[0]?.decision.id ?? null));
      setSearching(false);
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const selected = useMemo(
    () => decisions.find((decision) => decision.id === selectedId) ?? null,
    [decisions, selectedId],
  );

  const reviewQueue = useMemo(
    () => decisions.filter((decision) => decision.status !== "superseded" && dueForReview(decision)),
    [decisions],
  );

  const ordered = useMemo(
    () => [...decisions].sort((a, b) => b.decidedOn.localeCompare(a.decidedOn)),
    [decisions],
  );

  const addDecision = useCallback(async (draft: DraftDecision) => {
    const decision: Decision = {
      ...draft,
      id: newDecisionId(),
      createdAt: new Date().toISOString(),
    };
    setComposerOpen(false);
    setSelectedId(decision.id);

    if (user) {
      const result = await insertRemoteDecision(decision);
      if (!result.error && result.id) {
        setRemoteDecisions((current) => [{ ...decision, id: result.id as string }, ...current]);
        setSaveNote("Saved to your Postgres workspace.");
        return;
      }
      setSaveNote(result.error ?? "Could not save to the server — kept on this device.");
    } else {
      setSaveNote("Saved on this device. Sign in to keep it in your workspace.");
    }

    const next = [decision, ...stateRef.current];
    setLocalDecisions(next);
    saveDecisions(next);

    const embed = embedRef.current;
    if (!embed) return;
    try {
      const [vector] = await embed([decisionText(decision)]);
      setLocalDecisions((current) => {
        if (!current.some((item) => item.id === decision.id)) return current;
        const withVector = current.map((item) => (item.id === decision.id ? { ...item, embedding: vector } : item));
        saveDecisions(withVector);
        return withVector;
      });
      setRemoteDecisions((current) =>
        current.map((item) => (item.id === decision.id ? { ...item, embedding: vector } : item)),
      );
      setEmbedded((count) => count + 1);
    } catch (error) {
      console.warn("[because] could not embed new record", error);
    }
  }, [user]);

  const reset = () => {
    const seeded = resetWorkspace();
    setLocalDecisions(seeded);
    setQuery("");
    setResults([]);
    setSelectedId(null);
    setEmbedded(0);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-serif text-lg tracking-tight">because</span>
          </Link>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:inline">
            Lumen · team workspace
          </span>
          <div className="ml-auto flex items-center gap-3">
            <ModelBadge model={model} embedded={embedded} total={decisions.length} />
            {user ? (
              <button
                onClick={async () => {
                  await signOut();
                  setUser(null);
                  setRemoteDecisions([]);
                  setSaveNote("");
                }}
                className="focus-ring hidden rounded-md border border-line px-2.5 py-1.5 text-xs text-muted hover:text-ink sm:inline-block"
                title={user.email ?? "Signed in"}
              >
                {user.name || user.email?.split("@")[0] || "Account"} · sign out
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="focus-ring rounded-md border border-line-strong px-3 py-2 text-sm hover:bg-surface"
              >
                Sign in
              </button>
            )}
            <button
              onClick={() => setComposerOpen(true)}
              className="focus-ring rounded-md bg-ink px-3.5 py-2 text-sm font-medium text-paper hover:opacity-90"
            >
              Record decision
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-0 px-0 lg:grid-cols-[minmax(0,1fr)_420px]">
        <main className="min-w-0 border-line px-5 py-8 lg:border-r lg:pr-8">
          <div className="relative">
            <input
              ref={searchInput}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ask why: why did we drop Redis?"
              aria-label="Ask about a decision"
              className="focus-ring w-full rounded-xl border border-line-strong bg-surface py-4 pl-4 pr-16 font-serif text-lg outline-none placeholder:text-muted/70"
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">
              ⌘K
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {["why is the queue not Redis?", "do enterprise customers get SSO?", "where is EU data stored?", "how do we charge for heavy usage?"].map(
              (example) => (
                <button
                  key={example}
                  onClick={() => setQuery(example)}
                  className="focus-ring rounded-full border border-line px-2.5 py-1 text-xs text-muted transition hover:border-line-strong hover:text-ink"
                >
                  {example}
                </button>
              ),
            )}
          </div>

          {saveNote && (
            <p aria-live="polite" className="mt-3 rounded-md border border-line bg-surface px-3 py-2 text-xs text-muted">
              {saveNote}
            </p>
          )}

          <p aria-live="polite" className="mt-4 text-xs text-muted">
            {query.trim()
              ? searching
                ? "Ranking records…"
                : `${results.length} ${results.length === 1 ? "record" : "records"} ranked ${
                    model === "ready" ? "by meaning on this device" : "by wording"
                  }`
              : `${decisions.length} records · ${reviewQueue.length} due for review`}
          </p>

          {!ready ? (
            <div className="mt-8 space-y-3">
              {[0, 1, 2].map((index) => (
                <div key={index} className="h-28 animate-pulse rounded-xl border border-line bg-surface/60" />
              ))}
            </div>
          ) : query.trim() ? (
            <div className="mt-6 space-y-3">
              {results.length === 0 && !searching && (
                <div className="card p-6">
                  <p className="font-serif text-xl">Nothing matches that yet.</p>
                  <p className="mt-1 text-sm text-muted">
                    Try different words, or record the decision so the next person finds it.
                  </p>
                  <button
                    onClick={() => setComposerOpen(true)}
                    className="focus-ring mt-4 rounded-md border border-line-strong px-3 py-2 text-sm hover:bg-paper"
                  >
                    Record a decision
                  </button>
                </div>
              )}
              {results.map((row) => (
                <DecisionRow
                  key={row.decision.id}
                  decision={row.decision}
                  query={query}
                  score={row.score}
                  reason={row.reason}
                  selected={row.decision.id === selectedId}
                  onSelect={() => setSelectedId(row.decision.id)}
                />
              ))}

              {results.length > 0 && results.length < 3 && (
                <section className="pt-2">
                  <p className="label">Also in this workspace</p>
                  <div className="mt-2 space-y-2">
                    {decisions
                      .filter((decision) => !results.some((row) => row.decision.id === decision.id))
                      .slice(0, 3)
                      .map((decision) => (
                        <DecisionRow
                          key={decision.id}
                          decision={decision}
                          query=""
                          selected={decision.id === selectedId}
                          onSelect={() => setSelectedId(decision.id)}
                        />
                      ))}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="mt-8 space-y-8">
              <section>
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xl">Due for review</h2>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    {reviewQueue.length} open
                  </span>
                </div>
                <div className="mt-3 space-y-3">
                  {reviewQueue.length === 0 && (
                    <p className="card p-4 text-sm text-muted">
                      Nothing is overdue. Records with a review date show up here on the day.
                    </p>
                  )}
                  {reviewQueue.map((decision) => (
                    <DecisionRow
                      key={decision.id}
                      decision={decision}
                      query=""
                      selected={decision.id === selectedId}
                      onSelect={() => setSelectedId(decision.id)}
                    />
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xl">Every decision</h2>
                  <button onClick={reset} className="text-xs text-muted underline decoration-line hover:text-ink">
                    reset demo data
                  </button>
                </div>
                <div className="mt-3 space-y-3">
                  {ordered.map((decision) => (
                    <DecisionRow
                      key={decision.id}
                      decision={decision}
                      query=""
                      selected={decision.id === selectedId}
                      onSelect={() => setSelectedId(decision.id)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-[57px] max-h-[calc(100vh-57px)] overflow-y-auto px-6 py-8">
            {selected ? <Detail decision={selected} onClose={() => setSelectedId(null)} /> : <DetailEmpty />}
          </div>
        </aside>
      </div>

      {selected && (
        <div className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden" onClick={() => setSelectedId(null)}>
          <div
            className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-2xl border border-line bg-surface p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <Detail decision={selected} onClose={() => setSelectedId(null)} />
          </div>
        </div>
      )}

      <DecisionForm open={composerOpen} onClose={() => setComposerOpen(false)} onSubmit={addDecision} />
      <AuthDialog
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSignedIn={async () => {
          const sessionUser = await currentUser();
          setUser(sessionUser);
          const rows = await listRemoteDecisions();
          setRemoteDecisions(rows);
          setSaveNote(sessionUser ? "Signed in — records now save to Postgres." : "");
        }}
      />
    </div>
  );
}

function DecisionRow({
  decision,
  query,
  score,
  reason,
  selected,
  onSelect,
}: {
  decision: Decision;
  query: string;
  score?: number;
  reason?: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`focus-ring block w-full rounded-xl border p-4 text-left transition ${
        selected ? "border-accent/60 bg-surface shadow-sm" : "border-line bg-surface/60 hover:border-line-strong"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] font-medium leading-snug">
          <Highlight text={decision.question} query={query} />
        </p>
        {typeof score === "number" && score >= 0.3 && <ScorePill score={score} reason={reason ?? "meaning"} />}
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
        <Highlight text={decision.outcome} query={query} limit={220} />
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
        <StatusPill status={decision.status} />
        <span>{decision.owner}</span>
        <span>{formatDate(decision.decidedOn)}</span>
        {decision.reviewOn && <span className="text-accent">review {formatDate(decision.reviewOn)}</span>}
        {decision.tags.slice(0, 3).map((tag) => (
          <Tag key={tag}>#{tag}</Tag>
        ))}
      </div>
    </button>
  );
}

function Detail({ decision, onClose }: { decision: Decision; onClose: () => void }) {
  return (
    <article className="rise">
      <div className="flex items-start justify-between gap-3">
        <p className="label">{decision.demo ? "Demo record" : "Record"}</p>
        <button
          onClick={onClose}
          aria-label="Close record"
          className="focus-ring rounded-md border border-line px-2 py-0.5 text-xs text-muted hover:text-ink"
        >
          ×
        </button>
      </div>
      <h2 className="mt-2 text-2xl leading-tight">{decision.question}</h2>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-wider text-muted">
        <StatusPill status={decision.status} />
        <span>{decision.owner}</span>
        <span>decided {formatDate(decision.decidedOn)}</span>
        {decision.reviewOn && <span className="text-accent">review {formatDate(decision.reviewOn)}</span>}
      </div>

      <Section title="Context">
        <p className="text-sm leading-relaxed text-muted">{decision.context || "No context recorded."}</p>
      </Section>

      {decision.options.length > 0 && (
        <Section title="Options weighed">
          <ul className="space-y-2">
            {decision.options.map((option) => (
              <li key={option.label} className="rounded-lg border border-line bg-paper p-3">
                <p className="text-sm font-medium">{option.label}</p>
                <dl className="mt-1.5 grid gap-1 text-xs text-muted sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-wider text-ok">buys</dt>
                    <dd>{option.pros || "—"}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-wider text-accent">costs</dt>
                    <dd>{option.cons || "—"}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Decision">
        <p className="text-sm leading-relaxed">{decision.outcome}</p>
      </Section>

      {decision.consequences && (
        <Section title="What it commits us to">
          <p className="text-sm leading-relaxed text-muted">{decision.consequences}</p>
        </Section>
      )}

      <div className="mt-5 flex flex-wrap gap-1.5">
        {decision.tags.map((tag) => (
          <Tag key={tag}>#{tag}</Tag>
        ))}
      </div>
    </article>
  );
}

function DetailEmpty() {
  return (
    <div className="rounded-xl border border-dashed border-line-strong p-6">
      <p className="font-serif text-xl">Pick a record</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Or press <span className="font-mono text-xs">⌘K</span> and ask a question. The answer keeps the options you
        weighed, who decided, and when to look again.
      </p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{title}</h3>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

function ModelBadge({ model, embedded, total }: { model: ModelState; embedded: number; total: number }) {
  const copy =
    model === "unavailable"
      ? "keyword mode"
      : model === "loading"
        ? "loading model"
        : embedded < total
          ? `embedding ${embedded}/${total}`
          : "on-device search";
  const tone = model === "unavailable" ? "text-accent" : model === "ready" ? "text-ok" : "text-muted";
  return (
    <span
      className={`hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider sm:inline-flex ${tone}`}
      title="Sentence embeddings run in this browser tab. No text leaves the device."
    >
      <span className={`h-1.5 w-1.5 rounded-full ${model === "ready" ? "bg-ok" : "bg-current"}`} />
      {copy}
    </span>
  );
}
