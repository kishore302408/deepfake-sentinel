import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import { SIMULATED_FEED, POST_BY_ID } from "../lib/feed";

const CURSOR_KEY = "deepfake-sentinel:feed-cursor";

export default defineTool({
  description:
    "Return simulated feed posts newer than the last checked position. Uses a KV cursor so the same post is never returned twice. Call this first each turn.",
  inputSchema: z.object({
    limit: z.number().min(1).max(50).default(10).optional(),
  }),
  effect: "read",
  async execute({ limit = 10 }, ctx) {
    const cursor = (await ctx.host.kv.get(CURSOR_KEY)) as { lastId?: string } | undefined;
    const lastId = cursor?.lastId;

    let startIndex = 0;
    if (lastId) {
      const idx = SIMULATED_FEED.findIndex((p) => p.id === lastId);
      if (idx >= 0) startIndex = idx + 1;
    }

    const batch = SIMULATED_FEED.slice(startIndex, startIndex + limit);
    const newest = batch[batch.length - 1];

    if (newest) {
      await ctx.host.kv.put(CURSOR_KEY, { lastId: newest.id });
    }

    return {
      checkedFrom: lastId ?? "beginning",
      count: batch.length,
      posts: batch.map((p) => ({
        id: p.id,
        author: p.author,
        accountAgeDays: p.accountAgeDays,
        verified: p.verified,
        priorStrikes: p.priorStrikes,
        postsPerHour: p.postsPerHour,
        text: p.text,
        mediaType: p.mediaType,
      })),
      newestId: newest?.id ?? lastId,
    };
  },
});
