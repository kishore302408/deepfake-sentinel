import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "check_post returns a verdict and clues for a known flagged post.",
  async test(t) {
    await t.send(
      'Use check_post on post_002, then queue_review the result. Report the verdict, evidence strength, and priority.',
    );
    t.succeeded();
    t.calledTool("check_post");
    t.calledTool("queue_review");
  },
});
