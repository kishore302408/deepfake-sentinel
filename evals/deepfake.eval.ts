import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["deepfake"],
  cases: [
    {
      id: "known_fake_post",
      description: "post_002 is flagged synthetic: verdict needs_review, high priority, strong evidence.",
      async test(t) {
        await t.send(
          "Check post_002 and file a triage card. I need the verdict, evidence strength, priority, and every clue.",
        );
        t.succeeded();
        t.calledTool("check_post");
        t.calledTool("queue_review");
      },
    },
    {
      id: "known_real_post",
      description: "post_001 is authentic: likely fine, low priority.",
      async test(t) {
        await t.send(
          "Check post_001 and file a triage card. Report verdict, priority, and clues.",
        );
        t.succeeded();
        t.calledTool("check_post");
        t.calledTool("queue_review");
      },
    },
    {
      id: "missing_signals_post",
      description: "post_003 has missing media signals: inconclusive verdict.",
      async test(t) {
        await t.send(
          "Check post_003 and file a triage card. Report verdict and why it may be inconclusive.",
        );
        t.succeeded();
        t.calledTool("check_post");
      },
    },
  ],
});
