import { defineConnection } from "@grok/agent-sdk/connections";

// Local media-lab MCP connection placeholder. The two media tools live as
// server tools under bot/tools/ (inspect-media-metadata, reverse-image-search).
// Replace `url`/command with a real lab MCP server when available.
export default defineConnection({
  url: "http://127.0.0.1:9000/mcp",
});
