import assert from 'node:assert/strict';
const { aiErrorResponse, getAIProviderConfig, normalizeAIProviderError, validatePatientCompanionResponse } = await import(
  new URL('../../aiProvider.ts', import.meta.url).href
);

const original = {
  chat: process.env.GEMINI_CHAT_MODEL,
  vision: process.env.GEMINI_VISION_MODEL,
  fallback: process.env.GEMINI_FALLBACK_MODEL,
  timeout: process.env.AI_REQUEST_TIMEOUT_MS,
};

delete process.env.GEMINI_CHAT_MODEL;
delete process.env.GEMINI_VISION_MODEL;
delete process.env.GEMINI_FALLBACK_MODEL;
process.env.AI_REQUEST_TIMEOUT_MS = '999999';
const defaults = getAIProviderConfig();
assert.equal(defaults.chatModel, 'gemini-3.5-flash-lite');
assert.equal(defaults.visionModel, 'gemini-3.8-flash');
assert.equal(defaults.fallbackModel, 'gemini-3.8-flash');
assert.equal(defaults.timeoutMs, 120_000);

const cases: Array<[unknown, string, number, boolean]> = [
  [Object.assign(new Error('model unavailable: raw provider details'), { status: 404 }), 'AI_MODEL_UNAVAILABLE', 503, false],
  [Object.assign(new Error('quota exceeded'), { status: 429 }), 'AI_RATE_LIMITED', 429, true],
  [Object.assign(new Error('invalid API key secret-value'), { status: 401 }), 'AI_AUTH_FAILED', 503, false],
  [Object.assign(new Error('invalid argument with provider payload'), { status: 400 }), 'AI_INVALID_REQUEST', 400, false],
  [Object.assign(new Error('provider outage internals'), { status: 503 }), 'AI_PROVIDER_UNAVAILABLE', 503, true],
  [new DOMException('timed out', 'AbortError'), 'AI_TIMEOUT', 504, true],
];

for (const [input, code, status, retryable] of cases) {
  const normalized = normalizeAIProviderError(input);
  assert.equal(normalized.code, code);
  assert.equal(normalized.status, status);
  assert.equal(normalized.retryable, retryable);
  const response = aiErrorResponse(input);
  assert.equal(response.body.code, code);
  assert.equal(response.body.retryable, retryable);
  assert.doesNotMatch(JSON.stringify(response.body), /raw provider|secret-value|provider payload|outage internals/i);
}

const validated=validatePatientCompanionResponse({triageLevel:'ROUTINE',reply:' General information. ',immediateAction:'Ask a pharmacist.',emergencyAlert:false,suggestedQuickReplies:['One','Two','Three','Four','Discarded',42]});
assert.equal(validated.reply,'General information.');
assert.deepEqual(validated.suggestedQuickReplies,['One','Two','Three','Four']);
assert.equal(validated.advisoryOnly,true);
for(const invalid of [{},null,{triageLevel:'SAFE',reply:'x',immediateAction:'',emergencyAlert:false,suggestedQuickReplies:[]},{triageLevel:'ROUTINE',reply:'',immediateAction:'',emergencyAlert:false,suggestedQuickReplies:[]}])assert.throws(()=>validatePatientCompanionResponse(invalid),(error:any)=>error.code==='AI_INVALID_RESPONSE'&&error.status===502);

for (const [key, value] of Object.entries(original)) {
  const name = key === 'chat' ? 'GEMINI_CHAT_MODEL' : key === 'vision' ? 'GEMINI_VISION_MODEL' : key === 'fallback' ? 'GEMINI_FALLBACK_MODEL' : 'AI_REQUEST_TIMEOUT_MS';
  if (value === undefined) delete process.env[name]; else process.env[name] = value;
}

console.log('AI provider configuration and error-normalization tests passed.');
