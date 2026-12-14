import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";

const RESOLUTIONS_KEY = "deepfake-sentinel:resolutions";

export default defineTool({
  description:
    "Record the human reviewer's final call on a triage card. Only a human decides — this tool just records it.",
  inputSchema: z.object({
    postId: z.string(),
    decision: z.enum([
      "synthetic_misleading",
      "likely_synthetic",
      "authentic",
      "insufficient_evidence",
      "dismissed",
    ]),
    reviewerNotes: z.string().optional(),
  }),
  effect: "idempotent",
  dryRunResult: ({ postId }) => ({ recorded: false, postId }),
  async execute(input, ctx) {
    const existing = (await ctx.host.kv.get(RESOLUTIONS_KEY)) as
      | Array<{ postId: string; decision: string; reviewerNotes?: string; resolvedAt: string }>
      | undefined;
    const resolutions = existing ?? [];
    resolutions.push({
      ...input,
      resolvedAt: new Date().toISOString(),
    });
    await ctx.host.kv.put(RESOLUTIONS_KEY, resolutions);

    return {
      recorded: true,
      postId: input.postId,
      decision: input.decision,
    };
  },
});
