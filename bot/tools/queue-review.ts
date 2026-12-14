import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import { TriageCard } from "../lib/triage";

const QUEUE_KEY = "deepfake-sentinel:review-queue";

export default defineTool({
  description:
    "File a triage card into the review queue. Human reviewers pick cards from here. This is a write — call it once per post after check_post.",
  inputSchema: z.object({
    postId: z.string(),
    author: z.string(),
    verdict: z.enum(["needs_review", "likely_fine", "inconclusive"]),
    clues: z.array(
      z.object({
        kind: z.string(),
        id: z.string(),
        label: z.string(),
        present: z.boolean(),
        detail: z.string(),
      }),
    ),
    evidenceStrength: z.enum(["weak", "moderate", "strong"]),
    priority: z.enum(["high", "medium", "low"]),
    inconclusiveReason: z.string().nullish(),
    checkedAt: z.string().nullish(),
  }),
  effect: "idempotent",
  dryRunResult: ({ postId }) => ({ queued: false, postId }),
  async execute(input, ctx) {
    const card: TriageCard & { queued: boolean } = {
      ...input,
      queued: true,
      inconclusiveReason: input.inconclusiveReason ?? null,
      checkedAt: input.checkedAt ?? new Date().toISOString(),
    };

    const existing = (await ctx.host.kv.get(QUEUE_KEY)) as TriageCard[] | undefined;
    const queue = existing ?? [];
    queue.push(card);
    await ctx.host.kv.put(QUEUE_KEY, queue);

    return {
      queued: true,
      postId: card.postId,
      priority: card.priority,
      verdict: card.verdict,
      queueLength: queue.length,
    };
  },
});
