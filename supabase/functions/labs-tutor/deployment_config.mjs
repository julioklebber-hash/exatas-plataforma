// Public deployment settings. Provider and database secrets stay in environment variables.
export const deploymentConfig = Object.freeze({
  accessMode: 'single_account',
  // Preserve the deployed provider until GEMINI_API_KEY and LABS_TUTOR_PROVIDER
  // are configured together in Supabase secrets.
  provider: 'workspace_agent',
  geminiModel: 'gemini-3.5-flash-lite',
  agentTriggerId: 'agtch_6b173537ba108191a079e62bcff547af',
  allowedOrigins: Object.freeze(['https://exatas-labs-estudo.workspace-de-5911.chatgpt.site']),
  // Windows app (Electron, custom scheme). Add it to ALLOWED_ORIGINS to enable.
  desktopOrigin: 'app://exatas'
});
