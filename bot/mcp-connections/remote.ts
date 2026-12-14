import { defineConnection } from "@grok/agent-sdk/connections";

// Placeholder remote MCP connection. Replace the URL with a real media-forensics
// endpoint when you have one. Optional so serve won't fail if it's unreachable.
export default defineConnection({
  url: "https://mcp.example.com/sse",
  headers: { authorization: "Bearer ${MEDIA_LAB_TOKEN}" },
  advertiseTools: true,
  optional: true,
});
