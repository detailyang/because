"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Decision, DecisionOption } from "@/lib/types";

const emptyOption = (): DecisionOption => ({ label: "", pros: "", cons: "" });

export type DraftDecision = Omit<Decision, "id" | "createdAt" | "embedding" | "demo">;

export function DecisionForm({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (draft: DraftDecision) => void;
}) {
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [options, setOptions] = useState<DecisionOption[]>([emptyOption(), emptyOption()]);
  const [outcome, setOutcome] = useState("");
  const [consequences, setConsequences] = useState("");
  const [owner, setOwner] = useState("");
  const [reviewOn, setReviewOn] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => firstField.current?.focus(), 30);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = () => {
    if (question.trim().length < 8) {
      setError("Write the question the way someone would ask it.");
      return;
    }
    if (outcome.trim().length < 8) {
      setError("Record what you chose and why — that is the part people come back for.");
      return;
    }
    onSubmit({
      question: question.trim(),
      context: context.trim(),
      options: options
        .filter((option) => option.label.trim())
        .map((option) => ({ label: option.label.trim(), pros: option.pros.trim(), cons: option.cons.trim() })),
      outcome: outcome.trim(),
      consequences: consequences.trim(),
      owner: owner.trim() || "Unassigned",
      decidedOn: new Date().toISOString().slice(0, 10),
      reviewOn: reviewOn || null,
      tags: tags
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
      status: "active",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Record a decision"
        className="rise max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label">New record</p>
            <h2 className="mt-1 text-2xl">What did you decide?</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="focus-ring rounded-md border border-line px-2 py-1 text-sm text-muted hover:text-ink"
          >
            Esc
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <Field label="The question" hint="The way a new teammate would ask it.">
            <input
              ref={firstField}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Should we use Postgres or DynamoDB for billing?"
              className="focus-ring w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
            />
          </Field>

          <Field label="Context" hint="What forced the decision? Constraints matter more than prose.">
            <textarea
              value={context}
              onChange={(event) => setContext(event.target.value)}
              rows={3}
              placeholder="Volume is low, corrections must be atomic, finance needs joins."
              className="focus-ring w-full resize-y rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
            />
          </Field>

          <div>
            <div className="flex items-center justify-between">
              <span className="label">Options weighed</span>
              <button
                onClick={() => setOptions((current) => [...current, emptyOption()])}
                className="focus-ring rounded-md border border-line px-2 py-1 text-xs text-muted hover:text-ink"
              >
                + option
              </button>
            </div>
            <div className="mt-2 space-y-3">
              {options.map((option, index) => (
                <div key={index} className="rounded-lg border border-line bg-paper p-3">
                  <div className="flex gap-2">
                    <input
                      value={option.label}
                      onChange={(event) =>
                        setOptions((current) =>
                          current.map((item, i) => (i === index ? { ...item, label: event.target.value } : item)),
                        )
                      }
                      placeholder={`Option ${index + 1}`}
                      className="focus-ring w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm outline-none"
                    />
                    {options.length > 1 && (
                      <button
                        onClick={() => setOptions((current) => current.filter((_, i) => i !== index))}
                        aria-label={`Remove option ${index + 1}`}
                        className="focus-ring rounded-md border border-line px-2 text-xs text-muted hover:text-accent"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <input
                      value={option.pros}
                      onChange={(event) =>
                        setOptions((current) =>
                          current.map((item, i) => (i === index ? { ...item, pros: event.target.value } : item)),
                        )
                      }
                      placeholder="What it buys you"
                      className="focus-ring rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs outline-none"
                    />
                    <input
                      value={option.cons}
                      onChange={(event) =>
                        setOptions((current) =>
                          current.map((item, i) => (i === index ? { ...item, cons: event.target.value } : item)),
                        )
                      }
                      placeholder="What it costs you"
                      className="focus-ring rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Field label="What you chose" hint="And the one reason that decided it.">
            <textarea
              value={outcome}
              onChange={(event) => setOutcome(event.target.value)}
              rows={3}
              placeholder="Postgres. Money needs constraints and a join; the operational work was what we actually feared."
              className="focus-ring w-full resize-y rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
            />
          </Field>

          <Field label="Consequences" hint="What this commits you to, and the signal to reopen it.">
            <textarea
              value={consequences}
              onChange={(event) => setConsequences(event.target.value)}
              rows={2}
              placeholder="Every schema change is a reviewed migration. Revisit partitioning at 5M rows."
              className="focus-ring w-full resize-y rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Owner">
              <input
                value={owner}
                onChange={(event) => setOwner(event.target.value)}
                placeholder="Ada"
                className="focus-ring w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
              />
            </Field>
            <Field label="Review on">
              <input
                type="date"
                value={reviewOn}
                onChange={(event) => setReviewOn(event.target.value)}
                className="focus-ring w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
              />
            </Field>
            <Field label="Tags">
              <input
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="backend, cost"
                className="focus-ring w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
              />
            </Field>
          </div>

          {error && (
            <p role="alert" className="rounded-md border border-accent/40 bg-accent-soft px-3 py-2 text-sm text-accent">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button onClick={onClose} className="focus-ring rounded-md px-3 py-2 text-sm text-muted hover:text-ink">
            Cancel
          </button>
          <button
            onClick={submit}
            className="focus-ring rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90"
          >
            Save record
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {hint && <span className="mt-0.5 block text-[11px] text-muted">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
