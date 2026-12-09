import { createTutorHandler } from './handler.mjs';
import { deploymentConfig } from './deployment_config.mjs';

// Fetch and Web APIs only: no unpinned npm/jsr imports at request time.
const defaults: Record<string, string> = {
  ALLOWED_ORIGINS: deploymentConfig.allowedOrigins.join(','),
  LABS_ACCESS_MODE: deploymentConfig.accessMode,
  LABS_TUTOR_PROVIDER: deploymentConfig.provider,
  GEMINI_MODEL: deploymentConfig.geminiModel,
  WORKSPACE_AGENT_TRIGGER_ID: deploymentConfig.agentTriggerId
};
const env = (name: string) => Deno.env.get(name) || defaults[name] || '';
Deno.serve(createTutorHandler({ env, fetchImpl: fetch }));
