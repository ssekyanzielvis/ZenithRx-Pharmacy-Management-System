import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';

export type AICapability = 'chat' | 'vision';

export type AIErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'AI_MODEL_UNAVAILABLE'
  | 'AI_RATE_LIMITED'
  | 'AI_TIMEOUT'
  | 'AI_INVALID_REQUEST'
  | 'AI_AUTH_FAILED'
  | 'AI_PROVIDER_UNAVAILABLE'
  | 'AI_INVALID_RESPONSE';

export class AIProviderError extends Error {
  readonly code: AIErrorCode;
  readonly status: number;
  readonly retryable: boolean;

  constructor(
    code: AIErrorCode,
    status: number,
    retryable: boolean,
    message: string,
  ) {
    super(message);
    this.name = 'AIProviderError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

export interface AIProviderConfig {
  chatModel: string;
  visionModel: string;
  fallbackModel?: string;
  timeoutMs: number;
}

export interface GenerateAIContentInput {
  capability: AICapability;
  contents: unknown;
  config?: Record<string, unknown>;
  signal?: AbortSignal;
}

export interface ValidatedPatientCompanionResponse {
  triageLevel:'ROUTINE'|'PHARMACIST_CONSULT_RECOMMENDED'|'URGENT_EMERGENCY';
  reply:string;
  immediateAction:string;
  emergencyAlert:boolean;
  suggestedQuickReplies:string[];
  advisoryOnly:true;
  disclaimer:string;
}

export function validatePatientCompanionResponse(candidate:unknown):ValidatedPatientCompanionResponse {
  const value=candidate as Record<string,unknown>|null;
  const allowed=['ROUTINE','PHARMACIST_CONSULT_RECOMMENDED','URGENT_EMERGENCY'];
  if(!value||typeof value!=='object'||typeof value.triageLevel!=='string'||!allowed.includes(value.triageLevel)||typeof value.reply!=='string'||!value.reply.trim()||value.reply.length>6000||typeof value.immediateAction!=='string'||value.immediateAction.length>1000||typeof value.emergencyAlert!=='boolean'||!Array.isArray(value.suggestedQuickReplies))throw new AIProviderError('AI_INVALID_RESPONSE',502,false,'The AI service returned an invalid response.');
  return {triageLevel:value.triageLevel as ValidatedPatientCompanionResponse['triageLevel'],reply:value.reply.trim(),immediateAction:value.immediateAction.trim(),emergencyAlert:value.emergencyAlert,suggestedQuickReplies:value.suggestedQuickReplies.filter((item):item is string=>typeof item==='string'&&Boolean(item.trim())).slice(0,4).map(item=>item.slice(0,160)),advisoryOnly:true,disclaimer:'AI-generated information, not a diagnosis or professional authorization. A licensed pharmacist must review medication decisions.'};
}

const DEFAULT_CHAT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_VISION_MODEL = 'gemini-3.8-flash';
const DEFAULT_FALLBACK_MODEL = 'gemini-3.8-flash';
const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_TIMEOUT_MS = 120_000;

let client: GoogleGenAI | null | undefined;

export function getAIProviderConfig(): AIProviderConfig {
  const configuredTimeout = Number(process.env.AI_REQUEST_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS);
  const timeoutMs = Number.isFinite(configuredTimeout)
    ? Math.min(MAX_TIMEOUT_MS, Math.max(1_000, configuredTimeout))
    : DEFAULT_TIMEOUT_MS;
  return {
    chatModel: process.env.GEMINI_CHAT_MODEL?.trim() || DEFAULT_CHAT_MODEL,
    visionModel: process.env.GEMINI_VISION_MODEL?.trim() || DEFAULT_VISION_MODEL,
    fallbackModel: process.env.GEMINI_FALLBACK_MODEL?.trim() || DEFAULT_FALLBACK_MODEL,
    timeoutMs,
  };
}

export function isAIConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function getClient(): GoogleGenAI {
  if (!isAIConfigured()) {
    throw new AIProviderError('AI_NOT_CONFIGURED', 503, false, 'AI assistance is not configured.');
  }
  if (client === undefined) {
    client = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
      httpOptions: { headers: { 'User-Agent': 'ZenithRx/1.0' } },
    });
  }
  return client!;
}

function numericStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const candidate = error as Record<string, unknown>;
  for (const value of [candidate.status, candidate.statusCode, candidate.code]) {
    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed >= 100 && parsed <= 599) return parsed;
  }
  return undefined;
}

export function normalizeAIProviderError(error: unknown): AIProviderError {
  if (error instanceof AIProviderError) return error;
  const status = numericStatus(error);
  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  if (error instanceof DOMException && error.name === 'AbortError' || /aborted|timeout|timed out/.test(message)) {
    return new AIProviderError('AI_TIMEOUT', 504, true, 'The AI service took too long to respond. Please try again.');
  }
  if (status === 401 || status === 403 || /api key|unauthenticated|permission denied/.test(message)) {
    return new AIProviderError('AI_AUTH_FAILED', 503, false, 'AI assistance is temporarily unavailable.');
  }
  if (status === 404 || /model.+not found|model.+unavailable|not supported/.test(message)) {
    return new AIProviderError('AI_MODEL_UNAVAILABLE', 503, false, 'The configured AI model is unavailable.');
  }
  if (status === 429 || /rate limit|resource exhausted|quota/.test(message)) {
    return new AIProviderError('AI_RATE_LIMITED', 429, true, 'AI assistance is busy. Please wait a moment and try again.');
  }
  if (status === 400 || /invalid argument|bad request|unsupported input/.test(message)) {
    return new AIProviderError('AI_INVALID_REQUEST', 400, false, 'The request could not be processed. Check the input and try again.');
  }
  if (status && status >= 500 || /fetch failed|network|econnreset|enotfound/.test(message)) {
    return new AIProviderError('AI_PROVIDER_UNAVAILABLE', 503, true, 'AI assistance is temporarily unavailable. Please try again.');
  }
  return new AIProviderError('AI_PROVIDER_UNAVAILABLE', 503, false, 'AI assistance is temporarily unavailable.');
}

function retryDelay(attempt: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 250 * 2 ** attempt + crypto.randomInt(0, 100)));
}

export async function generateAIContent(input: GenerateAIContentInput) {
  const provider = getClient();
  const settings = getAIProviderConfig();
  const primary = input.capability === 'vision' ? settings.visionModel : settings.chatModel;
  const models = [primary, settings.fallbackModel].filter((value, index, all): value is string => Boolean(value) && all.indexOf(value) === index);
  let lastError: AIProviderError | undefined;

  for (let modelIndex = 0; modelIndex < models.length; modelIndex += 1) {
    const model = models[modelIndex];
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const timeoutSignal = AbortSignal.timeout(settings.timeoutMs);
      const signal = input.signal ? AbortSignal.any([input.signal, timeoutSignal]) : timeoutSignal;
      const requestId = crypto.randomUUID();
      try {
        const response = await provider.models.generateContent({
          model,
          contents: input.contents as never,
          config: { ...input.config, abortSignal: signal },
        });
        if (typeof response.text !== 'string' || !response.text.trim()) {
          throw new AIProviderError('AI_INVALID_RESPONSE', 502, false, 'The AI service returned an invalid response.');
        }
        console.info(JSON.stringify({ event: 'ai_request_completed', requestId, capability: input.capability, model, fallback: modelIndex > 0 }));
        return response;
      } catch (error) {
        const normalized = normalizeAIProviderError(error);
        lastError = normalized;
        console.warn(JSON.stringify({ event: 'ai_request_failed', requestId, capability: input.capability, model, code: normalized.code, retryable: normalized.retryable }));
        const canRetry = normalized.retryable && attempt === 0;
        if (canRetry) {
          await retryDelay(attempt);
          continue;
        }
        const canFallback = modelIndex === 0 && models.length > 1 && ['AI_MODEL_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_PROVIDER_UNAVAILABLE', 'AI_TIMEOUT'].includes(normalized.code);
        if (canFallback) break;
        throw normalized;
      }
    }
  }
  throw lastError ?? new AIProviderError('AI_PROVIDER_UNAVAILABLE', 503, false, 'AI assistance is temporarily unavailable.');
}

export function aiErrorResponse(error: unknown): { status: number; body: { error: string; code: AIErrorCode; retryable: boolean } } {
  const normalized = normalizeAIProviderError(error);
  return { status: normalized.status, body: { error: normalized.message, code: normalized.code, retryable: normalized.retryable } };
}
