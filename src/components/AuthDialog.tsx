"use client";

import { useEffect, useRef, useState } from "react";
import { signIn, signUp } from "@/lib/backend";

export function AuthDialog({
  open,
  onClose,
  onSignedIn,
}: {
  open: boolean;
  onClose: () => void;
  onSignedIn: () => void;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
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

  const submit = async () => {
    if (!email.trim() || password.length < 8) {
      setError("Use a valid email and a password of at least 8 characters.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    const result =
      mode === "signin"
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password, name.trim() || email.split("@")[0]);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (mode === "signup" && "needsConfirmation" in result && result.needsConfirmation) {
      setNotice("Account created. Check your email to confirm, then sign in.");
      setMode("signin");
      return;
    }
    onSignedIn();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign in to Because"
        className="rise w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="label">{mode === "signin" ? "Welcome back" : "Create an account"}</p>
            <h2 className="mt-1 text-2xl">{mode === "signin" ? "Sign in" : "Start a workspace"}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="focus-ring rounded-md border border-line px-2 py-0.5 text-xs text-muted hover:text-ink"
          >
            Esc
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {mode === "signup" && (
            <input
              ref={firstField}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className="focus-ring w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
            />
          )}
          <input
            ref={mode === "signin" ? firstField : undefined}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@team.com"
            aria-label="Email"
            autoComplete="email"
            className="focus-ring w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void submit();
            }}
            placeholder="Password (8+ characters)"
            aria-label="Password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            className="focus-ring w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-md border border-accent/40 bg-accent-soft px-3 py-2 text-sm text-accent">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-3 rounded-md border border-line bg-paper px-3 py-2 text-sm text-muted">
            {notice}
          </p>
        )}

        <button
          onClick={() => void submit()}
          disabled={busy}
          className="focus-ring mt-5 w-full rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>

        <button
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError("");
          }}
          className="mt-3 w-full text-center text-xs text-muted underline decoration-line hover:text-ink"
        >
          {mode === "signin" ? "No account yet? Create one" : "Already have an account? Sign in"}
        </button>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
          Records are stored in your own Postgres database on AWS Amplify, one row per decision, protected by
          row-level security.
        </p>
      </div>
    </div>
  );
}
