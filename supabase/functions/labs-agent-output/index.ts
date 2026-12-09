import { createAgentOutputHandler } from './handler.mjs';

// Public MCP discovery; delivery is authorized by the capability of one request.
// This function alone uses verify_jwt=false. Student-facing labs-tutor keeps JWT.
Deno.serve(createAgentOutputHandler({
  env: (name: string) => Deno.env.get(name) || '',
  fetchImpl: fetch,
}));
