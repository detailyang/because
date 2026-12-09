import type { Decision, Ranked } from "./types";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

type EmbedFn = (texts: string[]) => Promise<number[][]>;

let embedderPromise: Promise<EmbedFn | null> | null = null;

export function embedderStatus() {
  return embedderPromise ? "started" : "idle";
}

/** Loads the 22 MB embedding model that ships with the app. Runs on the device. */
export function getEmbedder(): Promise<EmbedFn | null> {
  if (!embedderPromise) embedderPromise = initEmbedder();
  return embedderPromise;
}

async function initEmbedder(): Promise<EmbedFn | null> {
  try {
    const tf = await import("@huggingface/transformers");
    const env = tf.env as unknown as {
      allowRemoteModels: boolean;
      allowLocalModels: boolean;
      localModelPath: string;
      backends: { onnx: { wasm: { wasmPaths: string; numThreads: number } } };
    };
    env.allowRemoteModels = false;
    env.allowLocalModels = true;
    env.localModelPath = "/models/";
    env.backends.onnx.wasm.wasmPaths = "/ort/";
    env.backends.onnx.wasm.numThreads = 1;

    const pipe = await tf.pipeline("feature-extraction", MODEL_ID, {
      dtype: "q8",
      device: "wasm",
    } as never);

    return async (texts: string[]) => {
      if (!texts.length) return [];
      const output = (await pipe(texts, {
        pooling: "mean",
        normalize: true,
      } as never)) as unknown as {
        dims: number[];
        data: Float32Array;
      };
      const dim = output.dims[output.dims.length - 1];
      const flat = Array.from(output.data) as number[];
      const vectors: number[][] = [];
      for (let i = 0; i < texts.length; i += 1) {
        vectors.push(flat.slice(i * dim, (i + 1) * dim).map((v) => Math.round(v * 1e4) / 1e4));
      }
      return vectors;
    };
  } catch (error) {
    console.warn("[because] on-device embedding model unavailable, using keyword search", error);
    (globalThis as Record<string, unknown>).__becauseEmbedError = String(
      (error as Error)?.stack ?? error,
    );
    return null;
  }
}

export function cosine(a: number[], b: number[]): number {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i += 1) dot += a[i] * b[i];
  return dot;
}

const STOP = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are",
  "was", "were", "be", "been", "do", "does", "did", "we", "our", "us", "it", "its",
  "this", "that", "these", "those", "at", "by", "as", "from", "why", "how", "what",
  "when", "where", "who", "which", "should", "would", "could", "can", "not", "no",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !STOP.has(token));
}

/** Cheap lexical signal so search still works before the model loads. */
export function lexicalScore(query: string, decision: Decision): number {
  const queryTokens = tokenize(query);
  if (!queryTokens.length) return 0;
  const haystack = tokenize(
    [decision.question, decision.context, decision.outcome, decision.consequences ?? "", decision.tags.join(" ")]
      .join(" ")
      .toLowerCase(),
  );
  const questionTokens = new Set(tokenize(decision.question));
  const tagTokens = new Set(decision.tags.flatMap(tokenize));
  const counts = new Map<string, number>();
  for (const token of haystack) counts.set(token, (counts.get(token) ?? 0) + 1);

  let score = 0;
  const unique = new Set(queryTokens);
  for (const token of unique) {
    const tf = counts.get(token) ?? 0;
    if (!tf) continue;
    const idf = Math.log(1 + 1 / (1 + tf));
    score += 0.55 + idf + (questionTokens.has(token) ? 0.35 : 0) + (tagTokens.has(token) ? 0.2 : 0);
  }
  return Math.min(1, score / (unique.size * 1.15));
}

export function rank(
  decisions: Decision[],
  query: string,
  queryEmbedding: number[] | null,
): Ranked[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const scored = decisions.map((decision) => {
    const lexical = lexicalScore(trimmed, decision);
    const similarity =
      queryEmbedding && decision.embedding ? Math.max(0, cosine(queryEmbedding, decision.embedding)) : 0;
    const score = queryEmbedding && decision.embedding ? 0.74 * similarity + 0.26 * lexical : lexical;
    return {
      decision,
      score,
      similarity,
      lexical,
      reason:
        queryEmbedding && decision.embedding
          ? lexical > 0.18
            ? "meaning + wording"
            : "meaning"
          : "wording only",
    };
  });
  const ranked = scored.sort((a, b) => b.score - a.score);
  const strong = ranked.filter((row) => row.score >= 0.22 || row.lexical >= 0.12);
  // Keep a weak tail only when nothing is strong, so a miss still shows the closest records.
  return (strong.length ? strong : ranked.filter((row) => row.score >= 0.1)).slice(0, 5);
}

export function missingEmbeddings(decisions: Decision[]): Decision[] {
  return decisions.filter((decision) => !decision.embedding?.length);
}

export function decisionText(decision: Decision): string {
  return [decision.question, decision.context, decision.outcome, decision.consequences ?? "", decision.tags.join(", ")]
    .filter(Boolean)
    .join(" \n ");
}
