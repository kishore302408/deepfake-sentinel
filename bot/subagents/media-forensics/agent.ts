import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  description:
    "Deep media forensics on a single post: provenance, metadata, edit traces, reverse-image matches. Use when check_post flags media clues.",
  // Inherits the parent's grok-4.7 model.
});
