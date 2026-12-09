/* Stateless MCP delivery. No global inbound credential, OAuth claim or user JWT. */
import { validateOutput } from '../_shared/tutor_contract.mjs';

const PROTOCOLS = new Set(['2025-11-25', '2025-06-18', '2025-03-26']);
const LATEST_PROTOCOL = '2025-11-25';
const TOOL_NAME = 'deliver_tutor_answer';
const MAX_BODY_BYTES = 65536;
const MAX_RPC_BYTES = 1048576;
const MAX_RESULT_BYTES = 32768;
const MAX_RESPONSE_BYTES = 16384;
const REQUEST_TIMEOUT_MS = 12000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const TOKEN = /^[a-f0-9]{64}$/;
const DELIVERY_STATES = new Set(['dispatching', 'dispatch_unknown', 'queued', 'in_progress', 'suspended', 'awaiting_delivery', 'completed']);
const ARGUMENT_NAMES = ['requestId', 'deliveryToken', 'answer', 'steps', 'checkQuestion', 'citationIds', 'needsMoreContext'];
const encoder = new TextEncoder();
const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const namedKey = (env, name) => {
  try { const data = JSON.parse(env(name) || '{}'); return typeof data.default === 'string' ? data.default : ''; }
  catch { return ''; }
};

const TOOL = {
  name: TOOL_NAME,
  title: 'Entregar resposta ao pedido do tutor',
  description: 'Entrega somente a resposta do pedido identificado pelo requestId e deliveryToken recebidos na tarefa. Use apenas IDs dos trechos fornecidos naquela tarefa. Nunca inclua o token no texto, nas etapas ou nas referências. A ferramenta não lê outros pedidos e não substitui uma resposta já concluída.',
  inputSchema: {
    type: 'object', additionalProperties: false, required: ARGUMENT_NAMES,
    properties: {
      requestId: {type: 'string', format: 'uuid', description: 'UUID do pedido recebido na tarefa.'},
      deliveryToken: {type: 'string', pattern: '^[a-f0-9]{64}$', description: 'Capacidade específica deste pedido, recebida na tarefa; nunca reproduzir no conteúdo.'},
      answer: {type: 'string', minLength: 1, maxLength: 7000},
      steps: {type: 'array', maxItems: 8, items: {type: 'string', maxLength: 1800}},
      checkQuestion: {type: 'string', maxLength: 1000},
      citationIds: {type: 'array', maxItems: 8, items: {type: 'string', maxLength: 160}},
      needsMoreContext: {type: 'boolean'},
    },
  },
  outputSchema: {
    type: 'object', additionalProperties: false,
    required: ['saved', 'requestId', 'alreadySaved'],
    properties: {saved: {type: 'boolean', const: true}, requestId: {type: 'string', format: 'uuid'}, alreadySaved: {type: 'boolean'}},
  },
  annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false},
  // noauth describes transport-level OAuth only. Arguments still authorize each write.
  _meta: {securitySchemes: [{type: 'noauth'}]},
};

class DeliveryError extends Error {
  constructor(code) { super(code); this.code = code; }
}
const denied = () => new DeliveryError('DELIVERY_NOT_AUTHORIZED');
const unavailable = () => new DeliveryError('DELIVERY_UNAVAILABLE');
const toolError = code => ({content: [{type: 'text', text: JSON.stringify({error: code})}], isError: true});
const rpcError = (id, code, message) => ({jsonrpc: '2.0', id, error: {code, message}});

function exactOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && value === url.origin;
  } catch { return false; }
}

function acceptsBoth(header) {
  const accepted = new Set((header || '').toLowerCase().split(',').filter(value => {
    const q = value.match(/;\s*q\s*=\s*([0-9.]+)/);
    return !q || (Number(q[1]) > 0 && Number(q[1]) <= 1);
  }).map(value => value.split(';', 1)[0].trim()));
  return accepted.has('application/json') && accepted.has('text/event-stream');
}

async function readBoundedJson(source, maxBytes, signal) {
  const declared = source.headers.get('content-length');
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) throw new DeliveryError('BODY_TOO_LARGE');
  const reader = source.body?.getReader();
  if (!reader) throw new DeliveryError('INVALID_JSON');
  let size = 0;
  const parts = [];
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal?.addEventListener('abort', cancel, {once: true});
  try {
    if (signal?.aborted) throw unavailable();
    while (true) {
      const {done, value} = await reader.read();
      if (signal?.aborted) throw unavailable();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new DeliveryError('BODY_TOO_LARGE'); }
      parts.push(value);
    }
  } finally {
    signal?.removeEventListener('abort', cancel);
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.byteLength; }
  try { return JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
  catch { throw new DeliveryError('INVALID_JSON'); }
}

function validId(id) {
  return (typeof id === 'number' && Number.isSafeInteger(id)) ||
    (typeof id === 'string' && id.length > 0 && id.length <= 128 && !/[a-f0-9]{64}/i.test(id));
}

function validateArguments(args) {
  if (!isObject(args) || Object.keys(args).length !== ARGUMENT_NAMES.length || ARGUMENT_NAMES.some(name => !own(args, name))) throw new DeliveryError('INVALID_ARGUMENTS');
  if (typeof args.requestId !== 'string' || !UUID.test(args.requestId) || typeof args.deliveryToken !== 'string' || !TOKEN.test(args.deliveryToken)) throw denied();
  if (typeof args.answer !== 'string' || !args.answer.trim() || args.answer.length > 7000 ||
      !Array.isArray(args.steps) || args.steps.length > 8 || args.steps.some(s => typeof s !== 'string' || s.length > 1800) ||
      typeof args.checkQuestion !== 'string' || args.checkQuestion.length > 1000 ||
      !Array.isArray(args.citationIds) || args.citationIds.length > 8 || args.citationIds.some(id => typeof id !== 'string' || id.length > 160) ||
      typeof args.needsMoreContext !== 'boolean') throw new DeliveryError('INVALID_ANSWER');
  const raw = {answer: args.answer, steps: args.steps, checkQuestion: args.checkQuestion, citationIds: args.citationIds, needsMoreContext: args.needsMoreContext};
  if (JSON.stringify(raw).toLowerCase().includes(args.deliveryToken)) throw new DeliveryError('INVALID_ANSWER');
  return raw;
}

export function createAgentOutputHandler({env, fetchImpl = fetch, now = Date.now, cryptoImpl = globalThis.crypto}) {
  return async request => {
    const origin = request.headers.get('origin');
    const allowed = new Set((env('MCP_ALLOWED_ORIGINS') || '').split(',').map(s => s.trim()).filter(exactOrigin));
    const response = (status, data = null, extraHeaders = {}) => {
      let body = data === null ? null : JSON.stringify(data);
      if (body !== null && encoder.encode(body).byteLength > MAX_RESPONSE_BYTES) {
        status = 500; body = JSON.stringify(rpcError(null, -32603, 'Internal error'));
      }
      return new Response(body, {status, headers: {
        ...(body !== null ? {'Content-Type': 'application/json; charset=utf-8'} : {}),
        'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Vary': 'Origin',
        ...(origin && allowed.has(origin) ? {'Access-Control-Allow-Origin': origin} : {}),
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'content-type, accept, mcp-protocol-version',
        ...extraHeaders,
      }});
    };
    if (origin !== null && (!exactOrigin(origin) || !allowed.has(origin))) return response(403);
    if (request.method === 'OPTIONS') return response(204);
    if (request.method !== 'POST') return response(405, null, {Allow: 'POST, OPTIONS'});
    if (!acceptsBoth(request.headers.get('accept'))) return response(406, rpcError(null, -32600, 'Accept must include application/json and text/event-stream'));
    if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') return response(415, rpcError(null, -32600, 'JSON required'));
    const versionHeader = request.headers.get('mcp-protocol-version');
    if (versionHeader && !PROTOCOLS.has(versionHeader)) return response(400, rpcError(null, -32600, 'Unsupported protocol version'));

    const controller = new AbortController();
    const abort = () => controller.abort();
    request.signal?.addEventListener('abort', abort, {once: true});
    if (request.signal?.aborted) controller.abort();
    const timer = setTimeout(abort, REQUEST_TIMEOUT_MS);
    let id = null;
    try {
      let message;
      try { message = await readBoundedJson(request, MAX_BODY_BYTES, controller.signal); }
      catch (error) {
        if (error.code === 'BODY_TOO_LARGE') return response(413, rpcError(null, -32600, 'Request too large'));
        if (controller.signal.aborted) return response(408, rpcError(null, -32603, 'Request timed out'));
        return response(400, rpcError(null, -32700, 'Parse error'));
      }
      if (!isObject(message) || message.jsonrpc !== '2.0' || (own(message, 'id') && !validId(message.id))) return response(400, rpcError(null, -32600, 'Invalid request'));
      id = own(message, 'id') ? message.id : null;
      if (typeof message.method !== 'string' || !message.method || message.method.length > 128) {
        // The server initiates no RPCs; valid client responses are accepted and ignored.
        const clientResponse = id !== null && !own(message, 'method') &&
          ((own(message, 'result') && !own(message, 'error')) ||
           (isObject(message.error) && Number.isInteger(message.error.code) && typeof message.error.message === 'string' && !own(message, 'result')));
        return clientResponse ? response(202) : response(400, rpcError(id, -32600, 'Invalid request'));
      }
      if (own(message, 'result') || own(message, 'error') || (own(message, 'params') && !isObject(message.params))) return response(400, rpcError(id, -32600, 'Invalid request'));
      const params = message.params || {};
      if (id === null) {
        // Notifications never invoke a write or claim to cancel an external agent run.
        return message.method.startsWith('notifications/') ? response(202) : response(400);
      }
      const success = result => response(200, {jsonrpc: '2.0', id, result});
      if (message.method === 'initialize') {
        if (typeof params.protocolVersion !== 'string' || !isObject(params.capabilities) || !isObject(params.clientInfo) ||
            typeof params.clientInfo.name !== 'string' || !params.clientInfo.name || params.clientInfo.name.length > 128 ||
            typeof params.clientInfo.version !== 'string' || !params.clientInfo.version || params.clientInfo.version.length > 64) return response(200, rpcError(id, -32602, 'Invalid initialization parameters'));
        return success({protocolVersion: PROTOCOLS.has(params.protocolVersion) ? params.protocolVersion : LATEST_PROTOCOL,
          capabilities: {tools: {listChanged: false}}, serverInfo: {name: 'exatas-labs-agent-output', version: '1.0.0'}});
      }
      if (message.method === 'ping') return success({});
      if (message.method === 'tools/list') {
        if (params.cursor !== undefined) return response(200, rpcError(id, -32602, 'Invalid cursor'));
        return success({tools: [TOOL]});
      }
      if (message.method !== 'tools/call') return response(200, rpcError(id, -32601, 'Method not found'));
      if (params.name !== TOOL_NAME || !isObject(params.arguments)) return response(200, rpcError(id, -32602, 'Invalid tool request'));

      try {
        const args = params.arguments;
        const raw = validateArguments(args);
        if (typeof id === 'string' && id.toLowerCase().includes(args.deliveryToken)) return response(400, rpcError(null, -32600, 'Invalid request'));
        const base = (env('SUPABASE_URL') || '').replace(/\/$/, '');
        const serviceKey = env('LABS_SUPABASE_SECRET_KEY') || namedKey(env, 'SUPABASE_SECRET_KEYS');
        if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) || !serviceKey.startsWith('sb_secret_') || !cryptoImpl?.subtle) throw unavailable();
        const hash = async text => Array.from(new Uint8Array(await cryptoImpl.subtle.digest('SHA-256', encoder.encode(text))), n => n.toString(16).padStart(2, '0')).join('');
        const tokenHash = await hash(args.deliveryToken);
        const rpc = async (name, body) => {
          let result;
          try {
            const remote = await fetchImpl(base + '/rest/v1/rpc/' + name, {method: 'POST', redirect: 'error',
              headers: {apikey: serviceKey, 'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: controller.signal});
            result = await readBoundedJson(remote, MAX_RPC_BYTES, controller.signal);
            if (!remote.ok) {
              if (result?.message === 'DELIVERY_NOT_AUTHORIZED') throw denied();
              if (result?.message === 'DELIVERY_CONFLICT') throw new DeliveryError('DELIVERY_CONFLICT');
              throw unavailable();
            }
          } catch (error) { throw error instanceof DeliveryError ? error : unavailable(); }
          return result;
        };
        const authorized = await rpc('lab_agent_get_delivery', {p_request_id: args.requestId, p_delivery_token_hash: tokenHash});
        if (!isObject(authorized) || authorized.request_id !== args.requestId || !DELIVERY_STATES.has(authorized.state) ||
            !Number.isFinite(Date.parse(authorized.expires_at)) || Date.parse(authorized.expires_at) <= now()) throw denied();
        const chunks = authorized.chunks;
        if (!Array.isArray(chunks) || chunks.length > 7 || chunks.some(c => !isObject(c) || c.topic_id !== authorized.topic_id ||
            typeof c.chunk_id !== 'string' || typeof c.section_id !== 'string' || typeof c.heading !== 'string' || !Array.isArray(c.sources)) ||
            new Set(chunks.map(c => c.chunk_id)).size !== chunks.length) throw unavailable();
        let result;
        try { result = validateOutput(raw, chunks); }
        catch { throw new DeliveryError('INVALID_ANSWER'); }
        const serialized = JSON.stringify(result);
        if (serialized.toLowerCase().includes(args.deliveryToken) || encoder.encode(serialized).byteLength > MAX_RESULT_BYTES) throw new DeliveryError('INVALID_ANSWER');
        const resultHash = await hash(serialized);
        const completed = await rpc('lab_agent_complete_request', {p_request_id: args.requestId, p_delivery_token_hash: tokenHash, p_result: result, p_result_hash: resultHash});
        if (!isObject(completed) || completed.request_id !== args.requestId || completed.state !== 'completed' ||
            completed.result_hash !== resultHash || typeof completed.already_saved !== 'boolean') throw unavailable();
        const receipt = {saved: true, requestId: args.requestId, alreadySaved: completed.already_saved};
        return success({content: [{type: 'text', text: JSON.stringify(receipt)}], structuredContent: receipt, isError: false});
      } catch (error) {
        const code = error instanceof DeliveryError && ['DELIVERY_NOT_AUTHORIZED', 'DELIVERY_CONFLICT', 'INVALID_ARGUMENTS', 'INVALID_ANSWER'].includes(error.code) ? error.code : 'DELIVERY_UNAVAILABLE';
        return success(toolError(code));
      }
    } catch {
      return response(500, rpcError(id, -32603, 'Internal error'));
    } finally {
      clearTimeout(timer);
      request.signal?.removeEventListener('abort', abort);
    }
  };
}
