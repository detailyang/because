import type { DecisionStatus } from "@/lib/types";

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
      {children}
    </span>
  );
}

const STATUS_COPY: Record<DecisionStatus, { label: string; className: string }> = {
  active: { label: "active", className: "text-ok" },
  revisit: { label: "revisit", className: "text-accent" },
  superseded: { label: "superseded", className: "text-muted line-through" },
};

export function StatusPill({ status }: { status: DecisionStatus }) {
  const copy = STATUS_COPY[status] ?? STATUS_COPY.active;
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider ${copy.className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {copy.label}
    </span>
  );
}

export function ScorePill({ score, reason }: { score: number; reason: string }) {
  return (
    <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent">
      {score.toFixed(2)} {reason}
    </span>
  );
}

const STOP = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are",
  "was", "were", "do", "does", "did", "we", "our", "us", "it", "its", "this", "that",
  "why", "how", "what", "when", "where", "who", "which", "should", "would", "could",
]);

export function Highlight({ text, query, limit }: { text: string; query: string; limit?: number }) {
  const trimmed = limit && text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text;
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 2 && !STOP.has(token));
  if (!tokens.length) return <>{trimmed}</>;

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  const parts = trimmed.split(pattern);
  return (
    <>
      {parts.map((part, index) =>
        tokens.includes(part.toLowerCase()) ? <mark key={index}>{part}</mark> : <span key={index}>{part}</span>,
      )}
    </>
  );
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
