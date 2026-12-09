export type DecisionOption = {
  label: string;
  pros: string;
  cons: string;
};

export type DecisionStatus = "active" | "revisit" | "superseded";

export type Decision = {
  id: string;
  question: string;
  context: string;
  options: DecisionOption[];
  outcome: string;
  consequences?: string;
  owner: string;
  decidedOn: string;
  reviewOn?: string | null;
  tags: string[];
  status: DecisionStatus;
  supersededBy?: string | null;
  createdAt: string;
  embedding?: number[];
  demo?: boolean;
};

export type Ranked = {
  decision: Decision;
  score: number;
  similarity: number;
  lexical: number;
  reason: string;
};
