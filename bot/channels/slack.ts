import { slackChannel } from "@grok/agent-sdk/channels/slack";

export default slackChannel({
  suggestedPrompts: [
    {
      title: "Check feed",
      message: "Check the feed for new posts and file triage cards.",
    },
    {
      title: "Review queue",
      message: "Show me the review queue.",
    },
    {
      title: "Priorities",
      message: "What needs review first?",
    },
  ],
});
