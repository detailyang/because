"use client";

import { createClient } from "@aws-amplifygen3/backend-client-js";
import type { Decision } from "./types";

type Client = ReturnType<typeof createClient>;

let client: Client | null = null;

export function backend(): Client | null {
  const url = process.env.AMPLIFY_BACKEND_URL;
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key);
  return client;
}

export type SessionUser = { id?: string; email?: string; name?: string };

type Row = {
  id: string;
  question: string;
  context: string;
  options: Decision["options"];
  outcome: string;
  consequences: string;
  owner: string;
  decided_on: string;
  review_on: string | null;
  tags: string[];
  status: Decision["status"];
  slug: string | null;
  created_at: string;
};

function toDecision(row: Row): Decision {
  return {
    id: row.id,
    question: row.question,
    context: row.context ?? "",
    options: Array.isArray(row.options) ? row.options : [],
    outcome: row.outcome,
    consequences: row.consequences ?? "",
    owner: row.owner,
    decidedOn: row.decided_on,
    reviewOn: row.review_on,
    tags: row.tags ?? [],
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function currentUser(): Promise<SessionUser | null> {
  const db = backend();
  if (!db) return null;
  const { data, error } = await db.auth.getSession();
  if (error) return null;
  return (data?.session?.user as SessionUser | undefined) ?? null;
}

export async function signIn(email: string, password: string) {
  const db = backend();
  if (!db) return { error: "This build has no backend configured." };
  const { error } = await db.auth.signIn.email({ email, password });
  return { error: error ? describe(error) : null };
}

export async function signUp(email: string, password: string, name: string) {
  const db = backend();
  if (!db) return { error: "This build has no backend configured.", needsConfirmation: false };
  const { data, error } = await db.auth.signUp.email({ email, password, name });
  if (error) return { error: describe(error), needsConfirmation: false };
  const signedIn = Boolean(data?.session);
  if (!signedIn) {
    const { error: signInError } = await db.auth.signIn.email({ email, password });
    if (signInError) return { error: describe(signInError), needsConfirmation: true };
  }
  return { error: null, needsConfirmation: !signedIn };
}

export async function signOut() {
  await backend()?.auth.signOut();
}

export async function listRemoteDecisions(): Promise<Decision[]> {
  const db = backend();
  if (!db) return [];
  const { data, error } = await db
    .from("decisions")
    .select("id, question, context, options, outcome, consequences, owner, decided_on, review_on, tags, status, slug, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    console.warn("[because] could not load records", error.code, error.message);
    return [];
  }
  return (data as Row[]).map(toDecision);
}

export async function insertRemoteDecision(decision: Decision) {
  const db = backend();
  if (!db) return { error: "This build has no backend configured." };
  const { data, error } = await db
    .from("decisions")
    .insert({
      question: decision.question,
      context: decision.context,
      options: decision.options,
      outcome: decision.outcome,
      consequences: decision.consequences ?? "",
      owner: decision.owner,
      decided_on: decision.decidedOn,
      review_on: decision.reviewOn || null,
      tags: decision.tags,
      status: decision.status,
    })
    .select("id")
    .single();
  if (error) return { error: describe(error) };
  return { error: null, id: (data as { id: string }).id };
}

function describe(error: { code?: string; message?: string; status?: number }) {
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password do not match an account.";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with that email already exists — sign in instead.";
    case "PASSWORD_TOO_SHORT":
      return "Use a password with at least 8 characters.";
    case "AuthRetryableFetchError":
      return "Cannot reach the server. Check your connection and try again.";
    default:
      return error.status === 0 ? "Cannot reach the server." : (error.message ?? "Something went wrong.");
  }
}
