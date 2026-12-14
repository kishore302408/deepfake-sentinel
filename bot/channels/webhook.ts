import { defineChannel, POST } from "@grok/agent-sdk/channels";
import { z } from "zod";

export default defineChannel({
  routes: [
    POST("/feed-event", {
      description: "Simulator pushes a new post event to the watchdog.",
      bodySchema: z.object({
        postId: z.string().optional(),
        text: z.string().optional(),
        source: z.string().optional(),
      }),
      handler: async (_request, { send, body }) => {
        const msg =
          body.postId ?? body.text ?? body.source
            ? `New feed event: ${body.text ?? body.postId ?? body.source}`
            : "New feed event received.";

        await send(msg, {
          continuationToken: `feed:${body.postId ?? "event"}`,
          title: "Feed event",
        });
        return new Response(null, { status: 202 });
      },
    }),
  ],
});
