// Evidence-strength and priority scoring. Pure helpers — the model does the
// final wording, these just turn clues into numbers.

import type { JsonValue } from "@grok/agent-sdk";

export type EvidenceStrength = "weak" | "moderate" | "strong";
export type Priority = "high" | "medium" | "low";
export type Verdict = "needs_review" | "likely_fine" | "inconclusive";

export interface ClueScore {
  present: boolean;
  weight: number;
}

export const CLUE_WEIGHTS: Record<string, number> = {
  source_account_age_new: 0.15,
  source_prior_strikes: 0.2,
  source_posting_pattern_high: 0.15,
  source_unverified: 0.1,
  media_no_provenance: 0.1,
  metadata_inconsistent: 0.15,
  metadata_missing: 0.1,
  edit_tool_trace: 0.15,
  reverse_image_known_fake: 0.2,
  reverse_image_stock: 0.1,
};

export function scoreStrength(clues: ClueScore[]): EvidenceStrength {
  const total = clues.reduce((s, c) => s + (c.present ? c.weight : 0), 0);
  if (total >= 0.5) return "strong";
  if (total >= 0.25) return "moderate";
  return "weak";
}

export function scorePriority(
  strength: EvidenceStrength,
  hasUrgentSignal: boolean,
): Priority {
  if (strength === "strong" || hasUrgentSignal) return "high";
  if (strength === "moderate") return "medium";
  return "low";
}

export function verdictFrom(
  strength: EvidenceStrength,
  canDetermine: boolean,
): Verdict {
  if (!canDetermine) return "inconclusive";
  if (strength === "strong") return "needs_review";
  if (strength === "moderate") return "needs_review";
  return "likely_fine";
}

// Clue is stored in KV and returned from tools, so it needs an index
// signature to satisfy JsonValue / ToolResultValue.
export type Clue = {
  kind: string;
  id: string;
  label: string;
  present: boolean;
  detail: string;
  [key: string]: JsonValue;
};

export type TriageCard = {
  postId: string;
  author: string;
  verdict: Verdict;
  clues: Clue[];
  evidenceStrength: EvidenceStrength;
  priority: Priority;
  inconclusiveReason: string | null;
  checkedAt: string;
  [key: string]: JsonValue;
};
