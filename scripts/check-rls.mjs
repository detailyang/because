// Proves the row-level security model against a deployed backend:
// user A writes a row, user B and an anonymous client must not see it.
//
//   AMPLIFY_BACKEND_URL=... AMPLIFY_BACKEND_PUBLISHABLE_KEY=... \
//   CHECK_PASSWORD='...' node scripts/check-rls.mjs
//
// Creates two throwaway users and deletes its row; delete the users afterwards
// with `aws amplifygen3 backend user delete --env <env> --email <email> --yes`.

import { createClient, createClientFromEnv } from "@aws-amplifygen3/backend-client-js";

const password = process.env.CHECK_PASSWORD;
if (!password) throw new Error("set CHECK_PASSWORD to a throwaway password");

async function user(tag) {
  const backend = createClientFromEnv();
  const email = `rls-${tag}-${Date.now()}@example.com`;
  console.log("test user:", email);
  for (const result of [
    await backend.auth.signUp.email({ email, password, name: tag }),
    await backend.auth.signIn.email({ email, password }),
  ]) {
    if (result.error) throw new Error(result.error.message);
  }
  return backend;
}

const a = await user("a");
const b = await user("b");

const inserted = await a
  .from("decisions")
  .insert({
    question: "RLS probe: can another user read this?",
    outcome: "No. The policy scopes every row to owner_id = auth.uid().",
    owner: "probe",
  })
  .select("id")
  .single();
if (inserted.error) throw new Error(`${inserted.error.code} ${inserted.error.message}`);

try {
  const own = (await a.from("decisions").select("id")).data?.length ?? 0;
  const other = (await b.from("decisions").select("id")).data?.length ?? 0;
  const anon = (await createClientFromEnv().from("decisions").select("id")).data?.length ?? 0;
  const ok = own === 1 && other === 0 && anon === 0;
  console.log({ own, other, anon }, ok ? "OK" : "FAIL");
  process.exitCode = ok ? 0 : 1;
} finally {
  if (inserted.data?.id) await a.from("decisions").delete().eq("id", inserted.data.id);
}
