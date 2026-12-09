import {test, after} from 'node:test';
import assert from 'node:assert/strict';
import {createHash, webcrypto} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createAgentOutputHandler} from '../supabase/functions/labs-agent-output/handler.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REQUEST_ID = '0ba54cf2-9587-47af-af86-55fbf7b353bc';
const OTHER_ID = 'a12fa6ea-f1de-4e9d-8328-cf7c1bd0fb45';
const DELIVERY_TOKEN = 'abcdef0123456789'.repeat(4);
const SERVICE_KEY = 'sb_secret_test_only_never_a_real_key';
const START = Date.parse('2026-12-07T12:00:00.000Z');
const ENDPOINT = 'https://example.supabase.co/functions/v1/labs-agent-output';
const digest = value => createHash('sha256').update(value).digest('hex');
const copy = value => JSON.parse(JSON.stringify(value));
const results = [];
const sqlBoundaryEvidence = {};
const scenario = (name, fn) => test(name, async () => {
  try { await fn(); results.push({name, status: 'passed'}); }
  catch (error) { results.push({name, status: 'failed'}); throw error; }
});
const args = overrides => ({requestId: REQUEST_ID, deliveryToken: DELIVERY_TOKEN,
  answer: 'O valor do algarismo depende da posição que ele ocupa no número.',
  steps: ['Identifique a ordem ocupada pelo algarismo.'],
  checkQuestion: 'Quanto vale o algarismo 4 na posição das dezenas?',
  citationIds: ['t_1:conceito'], needsMoreContext: false, ...overrides});
const call = (arguments_, id = 1) => ({jsonrpc: '2.0', id, method: 'tools/call', params: {name: 'deliver_tutor_answer', arguments: arguments_}});
const message = (method, params = {}, id = 1) => ({jsonrpc: '2.0', id, method, params});
function request(payload, options = {}) {
  const headers = new Headers({'content-type': 'application/json', accept: 'application/json, text/event-stream'});
  for (const [key, value] of Object.entries(options.headers || {})) value === null ? headers.delete(key) : headers.set(key, value);
  const method = options.method || 'POST';
  return new Request(ENDPOINT, {method, headers, ...(method === 'GET' || method === 'HEAD' ? {} : {body: options.raw ?? JSON.stringify(payload)}),
    ...(options.signal ? {signal: options.signal} : {}), ...(options.duplex ? {duplex: options.duplex} : {})});
}
async function invoke(handler, payload, options = {}) {
  const response = await handler(request(payload, options));
  const text = await response.text();
  return {response, text, data: text ? JSON.parse(text) : null};
}
function fixture(options = {}) {
  let time = START, firstWrites = 0, lookups = 0, unlock;
  const barrier = new Promise(resolve => { unlock = resolve; });
  const calls = [];
  const row = {request_id: REQUEST_ID, user_id: OTHER_ID, topic_id: 't_1', corpus_hash: 'b'.repeat(64),
    delivery_token_hash: digest(DELIVERY_TOKEN), state: 'queued',
    input: {question: 'PERGUNTA_PRIVADA_DO_ALUNO'}, provider_run_id: 'apirun_PRIVATE',
    expires_at: new Date(START + 30 * 60 * 1000).toISOString(),
    result: null, result_hash: null,
    chunks: [{chunk_id: 't_1:conceito', topic_id: 't_1', section_id: 'conceito',
      heading: 'O valor posicional', body: 'TRECHO_PRIVADO_DO_SNAPSHOT',
      sources: [{title: 'Fonte do snapshot', coverage: 'Direta', note: 'Metadados autorais.'}]}],
    ...copy(options.row || {})};
  const values = {SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEYS: JSON.stringify({default: SERVICE_KEY}), ...options.env};
  const fetchImpl = async (url, init) => {
    assert.match(url, /^https:\/\/example\.supabase\.co\/rest\/v1\/rpc\/lab_agent_(get_delivery|complete_request)$/);
    assert.equal(init.method, 'POST');
    assert.equal(init.redirect, 'error');
    assert.equal(new Headers(init.headers).get('apikey'), values.LABS_SUPABASE_SECRET_KEY || SERVICE_KEY);
    assert.equal(new Headers(init.headers).has('authorization'), false);
    const body = JSON.parse(init.body);
    assert.equal(JSON.stringify(body).includes(DELIVERY_TOKEN), false);
    assert.equal(JSON.stringify(body).includes(SERVICE_KEY), false);
    const name = url.split('/').at(-1);
    calls.push({name, body: copy(body)});
    if (options.upstream) {
      const response = await options.upstream(name, body, row);
      if (response) return response;
    }
    const allowed = body.p_request_id === row.request_id && body.p_delivery_token_hash === row.delivery_token_hash &&
      Date.parse(row.expires_at) > time && !['created', 'failed', 'expired'].includes(row.state);
    if (!allowed) return Response.json({message: 'DELIVERY_NOT_AUTHORIZED', details: 'NEVER_RETURN_PRIVATE_DETAILS'}, {status: 400});
    if (name === 'lab_agent_get_delivery') {
      const snapshot = copy(row);
      if (options.concurrentLookups) { if (++lookups === 2) unlock(); await barrier; }
      return Response.json(snapshot);
    }
    if (options.expireAtCommit) {
      time = Date.parse(row.expires_at);
      return Response.json({message: 'DELIVERY_NOT_AUTHORIZED'}, {status: 400});
    }
    assert.deepEqual(Object.keys(body).sort(), ['p_request_id', 'p_delivery_token_hash', 'p_result', 'p_result_hash'].sort());
    assert.equal(body.p_result_hash, digest(JSON.stringify(body.p_result)));
    if (row.state === 'completed') {
      if (row.result_hash !== body.p_result_hash || JSON.stringify(row.result) !== JSON.stringify(body.p_result)) return Response.json({message: 'DELIVERY_CONFLICT'}, {status: 409});
      return Response.json({...row, already_saved: true});
    }
    firstWrites += 1;
    Object.assign(row, {state: 'completed', result: copy(body.p_result), result_hash: body.p_result_hash});
    return Response.json({...row, already_saved: false});
  };
  const handler = createAgentOutputHandler({env: name => values[name] || '', fetchImpl, now: () => time, cryptoImpl: webcrypto});
  return {handler, row, calls, writes: () => firstWrites};
}
function assertToolError(result, code) {
  assert.equal(result.response.status, 200);
  assert.equal(result.data.result.isError, true);
  assert.deepEqual(JSON.parse(result.data.result.content[0].text), {error: code});
  assert.equal(result.data.result.structuredContent, undefined);
  for (const secret of [DELIVERY_TOKEN, SERVICE_KEY, 'PERGUNTA_PRIVADA_DO_ALUNO', 'TRECHO_PRIVADO_DO_SNAPSHOT', 'apirun_PRIVATE', 'NEVER_RETURN_PRIVATE_DETAILS']) assert.equal(result.text.includes(secret), false);
}

scenario('Public initialization negotiates only implemented revisions and needs no backend credential', async () => {
  const handler = createAgentOutputHandler({env: () => '', fetchImpl: () => { throw Error('Discovery must not call an upstream'); }});
  for (const revision of ['2025-11-25', '2025-06-18', '2025-03-26']) {
    const result = await invoke(handler, message('initialize', {protocolVersion: revision, capabilities: {}, clientInfo: {name: 'test', version: '1'}}));
    assert.equal(result.response.status, 200);
    assert.equal(result.data.result.protocolVersion, revision);
    assert.deepEqual(result.data.result.capabilities, {tools: {listChanged: false}});
    assert.equal(result.response.headers.has('Mcp-Session-Id'), false);
  }
  const newer = await invoke(handler, message('initialize', {protocolVersion: '2026-07-28', capabilities: {}, clientInfo: {name: 'test', version: '1'}}));
  assert.equal(newer.data.result.protocolVersion, '2025-11-25');
  const bad = await invoke(handler, message('initialize', {protocolVersion: '2025-11-25'}));
  assert.equal(bad.data.error.code, -32602);
});

scenario('Public discovery advertises one capability-checked write tool and a minimal receipt', async () => {
  const f = fixture({env: {SUPABASE_SECRET_KEYS: ''}});
  const result = await invoke(f.handler, message('tools/list'));
  assert.equal(result.data.result.tools.length, 1);
  const tool = result.data.result.tools[0];
  assert.equal(tool.name, 'deliver_tutor_answer');
  assert.deepEqual(tool._meta.securitySchemes, [{type: 'noauth'}]);
  assert.equal(tool.annotations.readOnlyHint, false);
  assert.equal(tool.annotations.idempotentHint, true);
  assert.deepEqual(tool.inputSchema.required.sort(), Object.keys(args()).sort());
  assert.equal(tool.inputSchema.additionalProperties, false);
  assert.deepEqual(tool.outputSchema.required.sort(), ['saved', 'requestId', 'alreadySaved'].sort());
  assert.equal(f.calls.length, 0);
  assert.equal(result.response.headers.get('cache-control'), 'no-store');
  assert.equal((await invoke(f.handler, message('tools/list', {cursor: 'unrecognized'}))).data.error.code, -32602);
});

scenario('Notifications and client responses return empty 202 and never write', async () => {
  const f = fixture();
  for (const notification of [{jsonrpc: '2.0', method: 'notifications/initialized'},
    {jsonrpc: '2.0', method: 'notifications/cancelled', params: {requestId: 1, reason: DELIVERY_TOKEN}},
    {jsonrpc: '2.0', method: 'notifications/unknown', params: {}},
    {jsonrpc: '2.0', id: 1, result: {}},
    {jsonrpc: '2.0', id: 1, error: {code: -32000, message: DELIVERY_TOKEN}}]) {
    const result = await invoke(f.handler, notification);
    assert.equal(result.response.status, 202); assert.equal(result.text, '');
  }
  const hiddenWrite = call(args()); delete hiddenWrite.id;
  const rejected = await invoke(f.handler, hiddenWrite);
  assert.equal(rejected.response.status, 400); assert.equal(rejected.text, '');
  assert.equal(f.calls.length, 0);
});

scenario('Ping and method errors preserve JSON-RPC envelopes without echoing unknown values', async () => {
  const f = fixture();
  assert.deepEqual((await invoke(f.handler, message('ping', {}, 0))).data, {jsonrpc: '2.0', id: 0, result: {}});
  const unknown = await invoke(f.handler, message('secret_' + DELIVERY_TOKEN));
  assert.equal(unknown.data.error.code, -32601); assert.equal(unknown.text.includes(DELIVERY_TOKEN), false);
  const badTool = await invoke(f.handler, message('tools/call', {name: DELIVERY_TOKEN, arguments: args()}));
  assert.equal(badTool.data.error.code, -32602); assert.equal(badTool.text.includes(DELIVERY_TOKEN), false);
  assert.equal(f.calls.length, 0);
});

scenario('Malformed JSON, UTF-8, envelopes, batches and unsupported protocol headers fail closed', async () => {
  const f = fixture();
  const malformed = await invoke(f.handler, null, {raw: '{"jsonrpc":'});
  assert.equal(malformed.response.status, 400); assert.equal(malformed.data.error.code, -32700);
  const invalidUtf = await invoke(f.handler, null, {raw: new Uint8Array([0xc3, 0x28])});
  assert.equal(invalidUtf.data.error.code, -32700);
  for (const body of [null, [], [message('ping')], {jsonrpc: '1.0', id: 1, method: 'ping'},
    {jsonrpc: '2.0', id: null, method: 'ping'}, {jsonrpc: '2.0', id: {}, method: 'ping'},
    {jsonrpc: '2.0', id: 1.5, method: 'ping'}, {...message('ping'), params: []}, {...message('ping'), result: {}}]) {
    const result = await invoke(f.handler, body);
    assert.equal(result.response.status, 400); assert.equal(result.data.error.code, -32600);
  }
  const modern = await invoke(f.handler, message('tools/list'), {headers: {'mcp-protocol-version': '2026-07-28'}});
  assert.equal(modern.response.status, 400); assert.equal(modern.data.error.message, 'Unsupported protocol version');
  assert.equal(f.calls.length, 0);
});

scenario('Absent Origin permits server calls; explicit origins require exact configured HTTPS allowlist', async () => {
  const f = fixture({env: {MCP_ALLOWED_ORIGINS: 'https://chatgpt.com,*,null,https://evil.example/path'}});
  assert.equal((await invoke(f.handler, message('ping'))).response.status, 200);
  const allowed = await invoke(f.handler, message('ping'), {headers: {origin: 'https://chatgpt.com'}});
  assert.equal(allowed.response.headers.get('access-control-allow-origin'), 'https://chatgpt.com');
  for (const origin of ['null', 'https://chatgpt.com.evil.example', 'https://chatgpt.com/', 'http://chatgpt.com', 'https://evil.example']) {
    const result = await invoke(f.handler, message('tools/list'), {headers: {origin}});
    assert.equal(result.response.status, 403); assert.equal(result.text, '');
    assert.equal(result.response.headers.has('access-control-allow-origin'), false);
  }
  assert.equal((await invoke(f.handler, {}, {method: 'OPTIONS', headers: {origin: 'https://chatgpt.com'}})).response.status, 204);
  assert.equal((await invoke(f.handler, {}, {method: 'OPTIONS', headers: {origin: 'null'}})).response.status, 403);
  assert.equal(f.calls.length, 0);
});

scenario('HTTP methods and content negotiation follow the declared JSON-only Streamable HTTP subset', async () => {
  const f = fixture();
  for (const method of ['GET', 'DELETE', 'PUT']) {
    const result = await invoke(f.handler, {}, {method});
    assert.equal(result.response.status, 405); assert.equal(result.response.headers.get('allow'), 'POST, OPTIONS');
  }
  for (const accept of [null, 'application/json', 'text/event-stream', '*/*', 'application/json;q=0, text/event-stream']) {
    assert.equal((await invoke(f.handler, message('ping'), {headers: {accept}})).response.status, 406);
  }
  assert.equal((await invoke(f.handler, message('ping'), {headers: {'content-type': 'text/plain'}})).response.status, 415);
  assert.equal((await invoke(f.handler, message('ping'), {headers: {'content-type': 'application/json; charset=utf-8', 'mcp-protocol-version': '2025-06-18'}})).response.status, 200);
  assert.equal(f.calls.length, 0);
});

scenario('Valid delivery uses only hashed capability RPCs and returns no learner context or answer', async () => {
  const f = fixture();
  const result = await invoke(f.handler, call(args()), {headers: {authorization: 'Bearer irrelevant.caller.jwt'}});
  assert.equal(result.response.status, 200);
  const receipt = {saved: true, requestId: REQUEST_ID, alreadySaved: false};
  assert.deepEqual(result.data.result.structuredContent, receipt);
  assert.deepEqual(JSON.parse(result.data.result.content[0].text), receipt);
  assert.equal(result.data.result.isError, false);
  assert.deepEqual(f.calls.map(c => c.name), ['lab_agent_get_delivery', 'lab_agent_complete_request']);
  assert.deepEqual(f.calls[0].body, {p_request_id: REQUEST_ID, p_delivery_token_hash: digest(DELIVERY_TOKEN)});
  assert.deepEqual(f.row.result.citations[0], {id: 't_1:conceito', topicId: 't_1', sectionId: 'conceito', heading: 'O valor posicional', sources: f.row.chunks[0].sources});
  for (const value of [DELIVERY_TOKEN, SERVICE_KEY, f.row.input.question, f.row.chunks[0].body, f.row.result.answer, f.row.provider_run_id]) assert.equal(result.text.includes(value), false);
  assert.equal(f.writes(), 1);
});

scenario('Identical retries produce alreadySaved true and preserve the first result', async () => {
  const f = fixture();
  assert.equal((await invoke(f.handler, call(args()))).data.result.structuredContent.alreadySaved, false);
  const original = copy(f.row.result);
  const repeated = await invoke(f.handler, call(args(), 2));
  assert.equal(repeated.data.result.structuredContent.alreadySaved, true);
  assert.deepEqual(f.row.result, original); assert.equal(f.writes(), 1);
});

scenario('Concurrent equal callbacks use atomic finalization receipt instead of lookup-state inference', async () => {
  const f = fixture({concurrentLookups: true});
  const returned = await Promise.all([invoke(f.handler, call(args(), 1)), invoke(f.handler, call(args(), 2))]);
  assert.deepEqual(returned.map(r => r.data.result.structuredContent.alreadySaved).sort(), [false, true]);
  assert.equal(f.writes(), 1);
});

scenario('Real SQL delivery remains readable and idempotent when the stored row grows beyond 256 KiB', async () => {
  const {PGlite} = await import('@electric-sql/pglite');
  const db = new PGlite();
  try {
    await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;
      create schema auth;create table auth.users(id uuid primary key);grant usage on schema auth to service_role;
      grant select on auth.users to service_role;insert into auth.users values('${OTHER_ID}');`);
    const migrations = fs.readdirSync(path.join(ROOT, 'supabase/migrations')).filter(name =>
      name.endsWith('_labs_theory_tutor.sql') || name.endsWith('_labs_workspace_agent.sql')).sort();
    assert.equal(migrations.length, 2);
    for (const name of migrations) {
      const relative = 'supabase/migrations/' + name;
      const bytes = fs.readFileSync(path.join(ROOT, relative));
      sqlBoundaryEvidence[relative] = digest(bytes);
      await db.exec(bytes.toString('utf8'));
    }
    const corpus = 'a'.repeat(64);
    await db.query("insert into public.lab_theory_topics(topic_id,subject,title,version,content_hash,corpus_hash,body,published) values ('t_1','Matemática','Exemplo',1,$1,$1,'{}',true)", [corpus]);
    await db.exec('set role service_role');
    const rpc = async (name, values) => (await db.query('select public.' + name + '(' + values.map((_, i) => '$' + (i + 1)).join(',') + ') as value', values)).rows[0].value;
    // These lengths fit snapshotChunks(), the JSONB limits and the real input contract.
    const source = {title: '数'.repeat(240), pages: '数'.repeat(100), coverage: '数'.repeat(40), note: '数'.repeat(300)};
    const chunks = Array.from({length: 7}, (_, i) => ({chunk_id: 't_1:s_' + i, topic_id: 't_1', section_id: 's_' + i,
      heading: '数'.repeat(240), body: '数'.repeat(2571), sources: Array.from({length: 12}, () => source)}));
    const input = {topicId: 't_1', corpusHash: corpus, mode: 'explicar', question: '数'.repeat(1600),
      history: Array.from({length: 3}, () => ({role: 'user', content: '数'.repeat(1200)}))};
    await rpc('lab_agent_begin_request', [OTHER_ID, REQUEST_ID, 't_1', corpus, corpus, JSON.stringify(input), JSON.stringify(chunks), digest(DELIVERY_TOKEN), 'agtch_local_size_regression']);
    await rpc('lab_agent_claim_dispatch', [OTHER_ID, REQUEST_ID]);
    const before = await rpc('lab_agent_get_delivery', [REQUEST_ID, digest(DELIVERY_TOKEN)]);
    assert.ok(Buffer.byteLength(JSON.stringify(before)) < 262144);
    const handler = createAgentOutputHandler({env: name => ({SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SECRET_KEYS: JSON.stringify({default: SERVICE_KEY})}[name] || ''), cryptoImpl: webcrypto,
      fetchImpl: async (url, init) => {
        assert.match(url, /^https:\/\/example\.supabase\.co\/rest\/v1\/rpc\/lab_agent_(get_delivery|complete_request)$/);
        assert.equal(new Headers(init.headers).get('apikey'), SERVICE_KEY);
        const data = JSON.parse(init.body), name = url.split('/').at(-1);
        const values = name === 'lab_agent_get_delivery' ? [data.p_request_id, data.p_delivery_token_hash] :
          [data.p_request_id, data.p_delivery_token_hash, JSON.stringify(data.p_result), data.p_result_hash];
        return Response.json(await rpc(name, values));
      }});
    const first = await invoke(handler, call(args({citationIds: ['t_1:s_0']})));
    assert.deepEqual(first.data.result.structuredContent, {saved: true, requestId: REQUEST_ID, alreadySaved: false});
    const stored = await rpc('lab_agent_get_request', [OTHER_ID, REQUEST_ID]);
    assert.equal(stored.state, 'completed');
    assert.ok(Buffer.byteLength(JSON.stringify(stored.result)) < 32768);
    const rowBytes = Buffer.byteLength(JSON.stringify(stored));
    assert.ok(rowBytes > 262144 && rowBytes < 1048576);
    const repeated = await invoke(handler, call(args({citationIds: ['t_1:s_0']}), 2));
    assert.deepEqual(repeated.data.result.structuredContent, {saved: true, requestId: REQUEST_ID, alreadySaved: true});
    assert.equal((await rpc('lab_agent_get_request', [OTHER_ID, REQUEST_ID])).result_hash, stored.result_hash);
    sqlBoundaryEvidence.lookupBytesBeforeDelivery = Buffer.byteLength(JSON.stringify(before));
    sqlBoundaryEvidence.rowBytesAfterDelivery = rowBytes;
    sqlBoundaryEvidence.engine = (await db.query('select version()')).rows[0].version;
  } finally { await db.close(); }
});

scenario('Different answer cannot replace a completed result', async () => {
  const f = fixture();
  await invoke(f.handler, call(args()));
  const original = copy(f.row.result);
  assertToolError(await invoke(f.handler, call(args({answer: 'Outra resposta que tenta substituir a primeira.'}))), 'DELIVERY_CONFLICT');
  assert.deepEqual(f.row.result, original); assert.equal(f.writes(), 1);
});

scenario('Malformed UUIDs and delivery tokens are rejected before any RPC', async () => {
  const f = fixture();
  for (const override of [{requestId: DELIVERY_TOKEN}, {requestId: 'not-a-uuid'}, {requestId: '00000000-0000-0000-0000-000000000000'},
    {deliveryToken: ''}, {deliveryToken: 'z'.repeat(64)}, {deliveryToken: DELIVERY_TOKEN.toUpperCase()}, {deliveryToken: 'a'.repeat(63)}, {deliveryToken: SERVICE_KEY}]) {
    assertToolError(await invoke(f.handler, call(args(override))), 'DELIVERY_NOT_AUTHORIZED');
  }
  assert.equal(f.calls.length, 0);
});

scenario('Wrong request, wrong token and invisible request share the same generic authorization failure', async () => {
  const outputs = [];
  for (const override of [{requestId: OTHER_ID}, {deliveryToken: '1'.repeat(64)}]) {
    const f = fixture(); const result = await invoke(f.handler, call(args(override)));
    assertToolError(result, 'DELIVERY_NOT_AUTHORIZED'); outputs.push(result.data.result);
    assert.equal(f.calls.length, 1); assert.equal(f.writes(), 0);
  }
  assert.deepEqual(outputs[0], outputs[1]);
});

scenario('Expired or terminal requests and expiration between lookup and commit cannot save', async () => {
  for (const row of [{expires_at: new Date(START).toISOString()}, {state: 'expired'}, {state: 'failed'}, {state: 'created'}]) {
    const f = fixture({row}); assertToolError(await invoke(f.handler, call(args())), 'DELIVERY_NOT_AUTHORIZED'); assert.equal(f.writes(), 0);
  }
  const racing = fixture({expireAtCommit: true});
  assertToolError(await invoke(racing.handler, call(args())), 'DELIVERY_NOT_AUTHORIZED');
  assert.equal(racing.calls.length, 2); assert.equal(racing.writes(), 0);
});

scenario('Snapshot authorization rejects unrelated or non-retrieved citation IDs', async () => {
  for (const citationIds of [['t_2:conceito'], ['t_1:exemplo'], ['nonexistent'], ['t_1:conceito', 't_2:conceito']]) {
    const f = fixture(); assertToolError(await invoke(f.handler, call(args({citationIds}))), 'INVALID_ANSWER');
    assert.equal(f.calls.length, 1); assert.equal(f.writes(), 0);
  }
});

scenario('Substantive content needs a source and abstention uses shared safe teaching text', async () => {
  const missing = fixture();
  assertToolError(await invoke(missing.handler, call(args({citationIds: []}))), 'INVALID_ANSWER');
  assert.equal(missing.writes(), 0);
  const abstaining = fixture();
  const reply = await invoke(abstaining.handler, call(args({answer: 'Unsupported claim', steps: ['Unsupported step'], checkQuestion: 'Repita a afirmação sem fonte.', citationIds: [], needsMoreContext: true})));
  assert.equal(reply.data.result.isError, false);
  assert.equal(abstaining.row.result.needsMoreContext, true);
  assert.deepEqual(abstaining.row.result.citations, []); assert.deepEqual(abstaining.row.result.steps, []);
  assert.equal(JSON.stringify(abstaining.row.result).includes('Unsupported'), false);
  assert.equal(abstaining.row.result.checkQuestion, 'Qual conceito desta aula você quer compreender primeiro?');
});

scenario('Capability reproduction in any output field is rejected even for an abstention', async () => {
  const f = fixture();
  for (const token of [DELIVERY_TOKEN, DELIVERY_TOKEN.toUpperCase()]) {
    for (const override of [{answer: 'Token ' + token}, {steps: [token]}, {checkQuestion: token}, {citationIds: [token]},
      {answer: token, citationIds: [], needsMoreContext: true}]) {
      assertToolError(await invoke(f.handler, call(args(override))), 'INVALID_ANSWER');
    }
  }
  assert.equal(f.calls.length, 0);
});

scenario('Argument shape and answer bounds are enforced before data access', async () => {
  const f = fixture();
  const extra = args({userId: OTHER_ID});
  assertToolError(await invoke(f.handler, call(extra)), 'INVALID_ARGUMENTS');
  const absent = args(); delete absent.deliveryToken;
  assertToolError(await invoke(f.handler, call(absent)), 'INVALID_ARGUMENTS');
  for (const override of [{answer: 'x'.repeat(7001)}, {answer: '   '}, {steps: Array(9).fill('step')},
    {steps: ['x'.repeat(1801)]}, {checkQuestion: 'x'.repeat(1001)}, {citationIds: Array(9).fill('t_1:conceito')},
    {citationIds: [null]}, {needsMoreContext: 'false'}]) assertToolError(await invoke(f.handler, call(args(override))), 'INVALID_ANSWER');
  assert.equal(f.calls.length, 0);
});

scenario('Declared and streamed request byte limits prevent oversized parsing', async () => {
  const f = fixture();
  const declared = await invoke(f.handler, message('ping'), {headers: {'content-length': '65537'}});
  assert.equal(declared.response.status, 413);
  const data = new TextEncoder().encode(JSON.stringify({...message('ping'), extra: 'x'.repeat(65536)}));
  const stream = new ReadableStream({start(controller) { controller.enqueue(data.slice(0, 20000)); controller.enqueue(data.slice(20000)); controller.close(); }});
  const streamed = await invoke(f.handler, null, {raw: stream, duplex: 'half', headers: {'content-length': '10'}});
  assert.equal(streamed.response.status, 413); assert.equal(f.calls.length, 0);
});

scenario('Stored result byte limit also covers source metadata from the authorized snapshot', async () => {
  const f = fixture({row: {chunks: [{chunk_id: 't_1:conceito', topic_id: 't_1', section_id: 'conceito', heading: 'Title', sources: [{title: 'x'.repeat(35000)}]}]}});
  assertToolError(await invoke(f.handler, call(args())), 'INVALID_ANSWER');
  assert.equal(f.calls.length, 1); assert.equal(f.writes(), 0);
});

scenario('Backend configuration uses the server default secret or explicit override only', async () => {
  const override = fixture({env: {LABS_SUPABASE_SECRET_KEY: 'sb_secret_override_for_test'}});
  assert.equal((await invoke(override.handler, call(args()))).data.result.isError, false);
  for (const env of [{SUPABASE_SECRET_KEYS: ''}, {SUPABASE_SECRET_KEYS: '{bad'}, {SUPABASE_SECRET_KEYS: JSON.stringify({default: 'not-secret'})},
    {SUPABASE_URL: 'https://evil.example'}, {SUPABASE_URL: 'http://example.supabase.co'}]) {
    const f = fixture({env});
    assertToolError(await invoke(f.handler, call(args())), 'DELIVERY_UNAVAILABLE'); assert.equal(f.calls.length, 0);
    assert.equal((await invoke(f.handler, message('tools/list'))).data.result.tools.length, 1);
  }
});

scenario('Upstream details, invalid JSON and thrown messages never escape through errors', async () => {
  for (const upstream of [
    async () => Response.json({message: DELIVERY_TOKEN + SERVICE_KEY, details: 'PERGUNTA_PRIVADA_DO_ALUNO'}, {status: 500}),
    async () => new Response(DELIVERY_TOKEN + SERVICE_KEY, {status: 500}),
    async () => { throw new Error(DELIVERY_TOKEN + SERVICE_KEY); },
    async () => new Response('x', {headers: {'content-length': '1048577'}}),
  ]) {
    const f = fixture({upstream}); assertToolError(await invoke(f.handler, call(args())), 'DELIVERY_UNAVAILABLE'); assert.equal(f.writes(), 0);
  }
});

scenario('Malformed authorized snapshot or completion receipt is never acknowledged as saved', async () => {
  const cases = [
    async name => name === 'lab_agent_get_delivery' ? Response.json({request_id: OTHER_ID, state: 'queued', expires_at: new Date(START + 60000).toISOString()}) : null,
    async name => name === 'lab_agent_get_delivery' ? Response.json({request_id: REQUEST_ID, state: 'queued', expires_at: 'invalid'}) : null,
    async (name, body, row) => name === 'lab_agent_get_delivery' ? Response.json({...row, chunks: [{...row.chunks[0], topic_id: 't_2'}]}) : null,
    async (name, body, row) => name === 'lab_agent_get_delivery' ? Response.json({...row, chunks: [row.chunks[0], row.chunks[0]]}) : null,
    async (name, body, row) => name === 'lab_agent_complete_request' ? Response.json({...row, state: 'completed', result_hash: body.p_result_hash}) : null,
  ];
  for (const upstream of cases) {
    const f = fixture({upstream}); const returned = await invoke(f.handler, call(args()));
    assert.equal(returned.data.result.isError, true); assert.equal(returned.data.result.structuredContent, undefined);
    assert.equal(returned.text.includes(DELIVERY_TOKEN), false);
  }
});

scenario('Aborted requests stop before RPC and tokens cannot be reflected through JSON-RPC IDs', async () => {
  const f = fixture(); const controller = new AbortController(); controller.abort();
  const cancelled = await invoke(f.handler, call(args()), {signal: controller.signal});
  assert.equal(cancelled.response.status, 408); assert.equal(f.calls.length, 0);
  const echoed = await invoke(f.handler, call(args(), DELIVERY_TOKEN));
  assert.equal(echoed.response.status, 400); assert.equal(echoed.data.id, null); assert.equal(echoed.text.includes(DELIVERY_TOKEN), false);
  assert.equal(f.calls.length, 0);
});

after(() => {
  const files = ['supabase/functions/labs-agent-output/index.ts', 'supabase/functions/labs-agent-output/handler.mjs',
    'supabase/functions/_shared/tutor_contract.mjs', 'tests/workspace_agent_output.test.mjs'];
  const report = {
    status: results.length > 0 && results.every(r => r.status === 'passed') ? 'passed' : 'failed',
    passed: results.filter(r => r.status === 'passed').length, total: results.length, checks: results,
    environment: 'Node Web APIs executing the shipped MCP handler and shared teaching validator, with bounded in-memory RPC fixtures plus one real PostgreSQL/WASM PGlite regression of the complete-row response size. No live agent, hosted write, MCP account connection or OAuth flow was exercised.',
    protocol: {transport: 'Streamable HTTP; stateless; JSON responses only', implementedRevisions: ['2025-11-25', '2025-06-18', '2025-03-26'],
      sse: false, sessions: false, batches: false, latest2026RevisionImplemented: false,
      chatgptConnectionTested: false, chatgptFallbackConfirmed: false,
      compatibilityNote: 'OpenAI documents Streamable HTTP and public initialize/list-tools discovery. Official MCP SDKs document fallback between protocol eras, but the consulted OpenAI pages do not promise a particular ChatGPT fallback algorithm. Live connection is pending.'},
    authentication: {discovery: 'public', delivery: 'request-specific UUID and capability token; SHA-256-only lookup', incomingJWT: false, oauthImplemented: false, globalInboundSecret: false},
    limits: {requestBytes: 65536, rpcResponseBytes: 1048576, storedResultBytes: 32768, httpResponseBytes: 16384, timeoutMs: 12000, executionExpiryMinutes: 30},
    atomicity: 'Handler invokes lab_agent_complete_request and trusts its already_saved receipt. Concurrent callback behavior uses an atomic fixture. The size regression executes the real RPCs on one PGlite connection; it does not test multi-connection PostgreSQL concurrency. SQL locking/RLS have a separate database suite.',
    sqlBoundaryRegression: {lookupBytesBeforeDelivery: sqlBoundaryEvidence.lookupBytesBeforeDelivery,
      rowBytesAfterDelivery: sqlBoundaryEvidence.rowBytesAfterDelivery, engine: sqlBoundaryEvidence.engine,
      migrationFiles: Object.fromEntries(Object.entries(sqlBoundaryEvidence).filter(([name]) => name.endsWith('.sql')))},
    liveTriggerCalled: false, liveMCPConnection: false, deployedByThisTest: false,
    files: Object.fromEntries(files.map(name => [name, digest(fs.readFileSync(path.join(ROOT, name)))])),
    sources: [
      {url: 'https://developers.openai.com/api/docs/guides/custom-mcp-server', scope: 'OpenAI custom MCP support, streaming HTTP, connection configuration and public discovery.'},
      {url: 'https://developers.openai.com/plugins/build/auth', scope: 'Per-tool _meta.securitySchemes noauth; metadata does not enforce server authorization.'},
      {url: 'https://modelcontextprotocol.io/specification/2025-11-25/basic/transports', scope: 'Origin validation, Accept headers, JSON responses, notifications 202, GET 405 and optional sessions.'},
      {url: 'https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle', scope: 'Version negotiation, initialization and capability declarations.'},
      {url: 'https://modelcontextprotocol.io/specification/2025-11-25/server/tools', scope: 'Tool schema, minimal results, protocol errors versus isError tool execution failures.'},
      {url: 'https://blog.modelcontextprotocol.io/posts/2026-07-28/', scope: 'Newer protocol replaces initialization with per-request metadata; not claimed as implemented.'},
      {url: 'https://ts.sdk.modelcontextprotocol.io/v2/api/%40modelcontextprotocol/server/server/createMcpHandler.html', scope: 'Official SDK legacy fallback; does not establish ChatGPT live-client behavior.'},
    ],
    reviewedAt: '2026-12-07',
  };
  fs.writeFileSync(path.join(ROOT, 'review/workspace_agent_output_validation.json'), JSON.stringify(report, null, 2) + '\n');
});
