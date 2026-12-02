import {requestTelemetry,installHealth} from './operations';
import {registerPatientDataRoutes} from './patientDataRoutes';
import {registerPosPaymentRoutes} from './posPaymentRoutes';
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Type } from '@google/genai';
import { aiErrorResponse, generateAIContent, isAIConfigured, validatePatientCompanionResponse } from './aiProvider';
import crypto from 'crypto';
import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, CopyObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { registerSyncRoutes } from './syncRoutes';
import { registerAuthRoutes, requireAuth } from './authRoutes';
import { registerCollaboratorRoutes } from './collaboratorRoutes';
import fs from 'fs';

const app = express();
app.disable('x-powered-by');
app.use(requestTelemetry);
installHealth(app, async()=>{
 const sb=getSupabaseAdmin();if(!sb)return false;
 const {error}=await sb.from('pharmacy_operations').select('request_id').limit(0).abortSignal(AbortSignal.timeout(3000));
 return !error;
});
const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';

// ─── Enterprise Security & Hardening Middleware ────────────────────────────
// In-Memory Rate Limiter & IP Quarantine Engine
interface IPRateBucket {
  count: number;
  firstRequestTime: number;
  failedAuthCount: number;
  quarantinedUntil?: number;
}
const ipBuckets = new Map<string, IPRateBucket>();

// Security Headers (HSTS, CSP, XSS, Clickjacking, MIME-Sniffing)
app.use((_req, res, next) => {
  const developmentWebSocket = process.env.NODE_ENV !== 'production' ? ' ws:' : '';
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self' 'unsafe-inline' https: data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https:; img-src 'self' data: blob: https:; connect-src 'self' https: wss:${developmentWebSocket}; frame-ancestors 'none';`
  );
  next();
});

// CORS Whitelist Handler — Supports local network mobile devices, LAN IP, and Vercel
app.use((req, res, next) => {
  const allowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3001',
    'http://127.0.0.1:3001',
    process.env.APP_URL || '',
  ].filter(Boolean);

  const origin = req.headers.origin;
  const isLocalNetwork = origin && /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin);
  const isAllowedHost = origin && (allowedOrigins.includes(origin) || (process.env.NODE_ENV !== 'production' && isLocalNetwork));

  if (origin && isAllowedHost) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Tenant-Id, X-MFA-Code');
  } else if (!origin) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// API Rate Limiting & Authentication Quarantine Engine (Scoped to /api routes only)
app.use('/api', (req, res, next) => {
  const isDev = process.env.NODE_ENV !== 'production';
  const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const isLocalhost = clientIp === '127.0.0.1' || clientIp === '::1' || clientIp === 'localhost' || clientIp.includes('127.0.0.1');

  const now = Date.now();
  const windowMs = 60 * 1000; // 1 Minute window
  // Higher limits for local dev and standard API requests; sensitive auth routes still protected
  const maxRequests = isDev && isLocalhost
    ? 5000
    : req.path.startsWith('/auth')
      ? Number(process.env.RATE_LIMIT_AUTH_PER_MIN ?? 60)
      : 1000;

  let bucket = ipBuckets.get(clientIp);
  if (!bucket) {
    bucket = { count: 0, firstRequestTime: now, failedAuthCount: 0 };
    ipBuckets.set(clientIp, bucket);
  }

  // Check if IP is in quarantine (e.g. from excessive failed attempts)
  if (bucket.quarantinedUntil && now < bucket.quarantinedUntil) {
    const retrySecs = Math.ceil((bucket.quarantinedUntil - now) / 1000);
    res.setHeader('Retry-After', retrySecs.toString());
    return res.status(429).json({
      error: 'Security Quarantine: IP temporarily blocked due to excessive authentication failures.',
      retryAfterSeconds: retrySecs,
    });
  }

  // Reset window if expired
  if (now - bucket.firstRequestTime > windowMs) {
    bucket.count = 0;
    bucket.firstRequestTime = now;
  }

  bucket.count++;
  if (bucket.count > maxRequests) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({
      error: 'Too many requests. Rate limit exceeded for this IP address.',
      retryAfterSeconds: 60,
    });
  }

  next();
});

app.use(express.json({ limit: '10mb' }));

// ─── Authentication, Authorization & API guards ──────────────────────────────────
registerAuthRoutes(app);
registerSyncRoutes(app);
registerCollaboratorRoutes(app);

// Every remaining /api route requires a valid signed token, except public health/security
// beacons, the payment-provider webhook (verified by its own signature), medicine catalog and auth endpoints.
const PUBLIC_API = [
  /^\/api\/health$/,
  /^\/api\/security\/failed-login$/,
  /^\/api\/auth\//,
  /^\/api\/payments\/webhook\//,
  /^\/api\/medicines/,
];

// Serve static pharmaceutical product shots
app.use('/medicines', express.static(path.join(process.cwd(), 'public', 'medicines')));

app.use('/api', (req, res, next) => {
  const full = `/api${req.path}`;
  if (PUBLIC_API.some((p) => p.test(full))) return next();
  return requireAuth()(req, res, next);
});
// Role gates
app.use('/api/patient', requireAuth('patient', 'staff'));
app.use('/api/files', requireAuth('patient', 'staff'));
app.use('/api/payments', (req, res, next) =>
  req.path.startsWith('/webhook/') ? next() : requireAuth('staff')(req, res, next),
);

/** Patients are always bound to their own identity; staff may act on a supplied patient. */
const resolvePatientId = (req: express.Request, supplied?: string) =>
  req.auth!.role === 'patient' ? req.auth!.sub : supplied;

// ─── Cloudflare R2 Client ─────────────────────────────────────────────────────
function getR2Client(): S3Client | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey) return null;
  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
}

const R2_BUCKET = process.env.R2_BUCKET_NAME ?? 'zenithrx-files';

// ─── Supabase Admin Client (server-side, service role) ───────────────────────
function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Security Endpoint: Report & Triage Failed Login Attempt
app.post('/api/security/failed-login', (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const { email } = req.body;
  const now = Date.now();

  let bucket = ipBuckets.get(clientIp);
  if (!bucket) {
    bucket = { count: 0, firstRequestTime: now, failedAuthCount: 0 };
    ipBuckets.set(clientIp, bucket);
  }

  bucket.failedAuthCount++;

  // 30 Failed Logins Trigger -> Auto Quarantine for 24 Hours
  if (bucket.failedAuthCount >= 30) {
    bucket.quarantinedUntil = now + 24 * 60 * 60 * 1000;
    console.warn(JSON.stringify({event:'ip_quarantined'}));
    return res.status(403).json({
      status: 'QUARANTINED',
      message: 'Security Alert: 30 failed login attempts detected. IP has been quarantined for 24 hours.',
      ip: clientIp,
      quarantinedUntil: new Date(bucket.quarantinedUntil).toISOString(),
    });
  }

  res.json({
    status: 'RECORDED',
    failedAttempts: bucket.failedAuthCount,
    remainingBeforeQuarantine: Math.max(0, 30 - bucket.failedAuthCount),
  });
});

// ─── Outbound Collaborator Invitation Email Dispatch Engine ─────────────────
app.post('/api/ai/parse-prescription', requireAuth('staff'), async (req, res) => {
  try {
    const { imageBase64, textContent } = req.body;
    const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 0 && imageBase64.length <= 9_500_000;
    const hasText = typeof textContent === 'string' && textContent.trim().length > 0 && textContent.length <= 20_000;
    if (!hasImage && !hasText) {
      return res.status(400).json({ error: 'Provide prescription text or a supported image within the size limit.', code: 'AI_INVALID_REQUEST', retryable: false });
    }
    if (!isAIConfigured()) {
      return res.status(503).json({
        error: 'AI assistance is not configured.',
        code: 'AI_NOT_CONFIGURED',
        fallback: true,
      });
    }

    const prompt = `You are Quantum RxAI, an expert clinical pharmacy assistant operating inside the ZenithRx Pharmacy Management System.
Analyze the provided prescription (image or handwritten/typed text notes) and extract structured medication information accurately.
Return JSON with patient info (name, age, gender, phone), doctor info (name, licence, hospital), prescribed medications list (drug name, dosage, frequency, duration, quantity), clinical notes, and any safety warnings.`;

    const parts: any[] = [];
    if (imageBase64) {
      // Remove data url prefix if exists
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: cleanBase64,
        },
      });
    }
    if (textContent) {
      parts.push({ text: `Prescription notes / text: ${textContent}` });
    }
    parts.push({ text: prompt });

    const response = await generateAIContent({
      capability: imageBase64 ? 'vision' : 'chat',
      contents: parts.length === 1 ? parts[0].text : { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            patientName:   { type: Type.STRING },
            patientAge:    { type: Type.STRING },
            patientGender: { type: Type.STRING },   // "Male" | "Female"
            patientPhone:  { type: Type.STRING },
            doctorName:    { type: Type.STRING },
            doctorLicence: { type: Type.STRING },
            hospitalName:  { type: Type.STRING },
            diagnosis:     { type: Type.STRING },
            medications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  drugName:            { type: Type.STRING },
                  dosage:              { type: Type.STRING },
                  frequency:           { type: Type.STRING },
                  duration:            { type: Type.STRING },
                  quantity:            { type: Type.INTEGER },
                  instructions:        { type: Type.STRING },
                  substitutionAllowed: { type: Type.BOOLEAN },
                },
                required: ['drugName', 'dosage', 'frequency', 'duration', 'instructions'],
              },
            },
            clinicalNotes: { type: Type.STRING },
            warnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['patientName', 'medications'],
        },
      },
    });

    const jsonText = response.text || '{}';
    const parsedData = JSON.parse(jsonText);
    return res.json({ success: true, data: parsedData });
  } catch (error: any) {
    const failure = aiErrorResponse(error);
    return res.status(failure.status).json(failure.body);
  }
});

// AI Endpoint: Clinical Drug Interaction & Allergy Checker
app.post('/api/ai/drug-check', requireAuth('staff'), async (req, res) => {
  try {
    const { medications, patientAllergies, conditions } = req.body;
    if (!Array.isArray(medications) || medications.length < 1 || medications.length > 50 || medications.some(value => typeof value !== 'string' || !value.trim() || value.length > 200)) {
      return res.status(400).json({ error: 'Provide between 1 and 50 valid medication names.', code: 'AI_INVALID_REQUEST', retryable: false });
    }
    if (!isAIConfigured()) {
      return res.status(503).json({ error: 'AI assistance is not configured.', code: 'AI_NOT_CONFIGURED', retryable: false });
    }

    const prompt = `Act as Quantum Pharma-Cash Clinical AI Engine. Analyze these medications and patient health factors for potential interactions or risks:
Medications: ${JSON.stringify(medications)}
Patient Known Allergies: ${patientAllergies || 'None listed'}
Medical Conditions: ${conditions || 'None listed'}

Evaluate:
1. Drug-Drug Interactions (Major, Moderate, Minor)
2. Allergy warnings
3. Dosing frequency sanity check
4. Clinical recommendations for dispensing pharmacist`;

    const response = await generateAIContent({
      capability: 'chat',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallRiskLevel: { type: Type.STRING }, // LOW, MEDIUM, HIGH, CRITICAL
            summary: { type: Type.STRING },
            interactions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  severity: { type: Type.STRING },
                  drugsInvolved: { type: Type.ARRAY, items: { type: Type.STRING } },
                  description: { type: Type.STRING },
                  actionRequired: { type: Type.STRING },
                },
              },
            },
            allergyAlerts: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['overallRiskLevel', 'summary', 'interactions'],
        },
      },
    });

    const jsonText = response.text || '{}';
    return res.json({ success: true, analysis: JSON.parse(jsonText) });
  } catch (err: any) {
    const failure = aiErrorResponse(err);
    return res.status(failure.status).json(failure.body);
  }
});

// AI Endpoint: Clinical Patient Counseling
app.post('/api/ai/counseling', requireAuth('staff'), async (req, res) => {
  try {
    const { drugName, patientName, dosage } = req.body;
    if (typeof drugName !== 'string' || !drugName.trim() || drugName.length > 200 || typeof dosage !== 'string' || !dosage.trim() || dosage.length > 500) {
      return res.status(400).json({ error: 'Provide a valid medicine name and dosage.', code: 'AI_INVALID_REQUEST', retryable: false });
    }
    if (!isAIConfigured()) {
      return res.status(503).json({ error: 'AI assistance is not configured.', code: 'AI_NOT_CONFIGURED', retryable: false });
    }

    const prompt = `Act as Quantum Pharma-Cash Clinical AI Engine. Provide a patient counseling leaflet for:
Patient: ${patientName || 'Patient'}
Medication: ${drugName || 'Unknown Medication'}
Dosage: ${dosage || 'As directed'}

Format the response as plain text (minimal markdown) with the following sections clearly labeled:
1. How to Take
2. Food & Drink
3. Missed Dose
4. Side Effects to Monitor
5. Storage`;

    const response = await generateAIContent({
      capability: 'chat',
      contents: prompt,
    });
    
    const text = response.text || '';
    return res.json({ success: true, counselingText: text });
  } catch (err: any) {
    const failure = aiErrorResponse(err);
    return res.status(failure.status).json(failure.body);
  }
});

// AI Endpoint: Quantum RxAI Patient Copilot (Triage, Medication Q&A, What to do when stuck)
app.post('/api/ai/patient-copilot', requireAuth('patient'), async (req, res) => {
  try {
    const {message}=req.body;
    if(req.body.consent!==true||typeof message!=='string'||message.length<1||message.length>2000)return res.status(400).json({error:'Consent and a message of 1-2000 characters are required.'});
    const history:any[]=[];const patientContext:any={};
    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    if (!isAIConfigured()) {
      return res.status(503).json({
        fallback: true,
        code: 'AI_NOT_CONFIGURED',
        retryable: false,
        error: 'AI assistance is not configured. Contact a licensed pharmacist for medicine or health questions.'
      });
    }

    const systemInstructions = `You are Quantum RxAI Patient Copilot, the AI Clinical Health Assistant embedded in the ZenithRx Pharmacy Management System in Uganda.
Your primary role is to assist patients when they are confused, stuck, or need guidance on:
1. General education about medicine labels and common terminology, while directing patient-specific dosing questions to a licensed pharmacist.
2. Helping patients prepare questions for their pharmacist and understand pharmacy services.
3. Describing general warning signs that warrant urgent professional assessment.
4. Explaining that medicine compatibility, side effects, diagnosis and treatment require professional review with the patient's full clinical record.
5. Offering plain English or Luganda phrasing when requested.

CRITICAL CLINICAL BOUNDARIES & SAFETY RULES:
- Never diagnose disease, prescribe, authorize treatment, confirm medicine compatibility, or give patient-specific dosing instructions.
- Always provide clear, compassionate, and step-by-step guidance.
- If symptoms indicate an emergency (e.g., chest pain radiating to arm, anaphylaxis, severe breathing difficulty, sudden facial droop, severe drug overdose), set triageLevel to 'URGENT_EMERGENCY' and instruct the patient to call emergency services or go to the nearest emergency ward immediately.
- If symptoms suggest a drug interaction, allergic rash, or dosage ambiguity, set triageLevel to 'PHARMACIST_CONSULT_RECOMMENDED' and encourage booking a teleconsultation with a licensed pharmacist.
- Otherwise, set triageLevel to 'ROUTINE'.`;

    const contextPrompt = `Patient Context:
- Full Name: ${patientContext.name || 'Patient'}
- Age: ${patientContext.age || 'Not specified'}
- Known Allergies: ${patientContext.allergies?.join(', ') || 'Not supplied to the AI'}
- Active Medications: ${patientContext.activeMedications?.join(', ') || 'Not supplied to the AI'}
- Chronic Conditions: ${patientContext.chronicConditions?.join(', ') || 'Not supplied to the AI'}

Conversation History:
${history.map((h: any) => `${h.sender === 'patient' ? 'Patient' : 'AI'}: ${h.content || h.text}`).join('\n')}

Current Patient Message: "${message}"`;

    const response = await generateAIContent({
      capability: 'chat',
      contents: `${systemInstructions}\n\n${contextPrompt}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            triageLevel: {
              type: Type.STRING,
              description: "Must be 'ROUTINE', 'PHARMACIST_CONSULT_RECOMMENDED', or 'URGENT_EMERGENCY'"
            },
            reply: {
              type: Type.STRING,
              description: "Warm, clinically accurate, and easily understandable guidance for the patient with Markdown support."
            },
            immediateAction: {
              type: Type.STRING,
              description: "Concise 1-2 sentence actionable step the patient should take right now."
            },
            emergencyAlert: {
              type: Type.BOOLEAN,
              description: "True if urgent emergency attention is required."
            },
            suggestedQuickReplies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 to 4 recommended follow-up questions or action buttons."
            }
          },
          required: ['triageLevel', 'reply', 'immediateAction', 'emergencyAlert', 'suggestedQuickReplies']
        }
      }
    });

    const parsed=validatePatientCompanionResponse(JSON.parse(response.text || '{}'));
    return res.json({ success: true, data: parsed });
  } catch (err: any) {
    const failure = aiErrorResponse(err);
    return res.status(failure.status).json(failure.body);
  }
});

// ─── Master Medicines & High-Fidelity Medicine Cards API ──────────────────────

registerPatientDataRoutes(app,getSupabaseAdmin);

/**
 * POST /api/files/upload-url
 * Returns a signed S3 PUT URL for direct browser → R2 upload.
 * Body: { fileName, mimeType, fileSizeBytes, retentionClass, referenceType?, referenceId?, tenantId, uploadedBy }
 */
app.post('/api/files/upload-url', async (req, res) => {
  try {
    const r2 = getR2Client();
    const sb = getSupabaseAdmin();

    if (!r2) {
      return res.status(503).json({ error: 'Cloudflare R2 is not configured. Add R2_* env vars.' });
    }

    const {
      fileName, mimeType, fileSizeBytes,
      retentionClass = 'general',
      referenceType, referenceId,
      tenantId: requestedTenantId,
    } = req.body;

    if (!sb) return res.status(503).json({error:'File metadata storage unavailable'});
    const patientUpload=req.auth!.role==='patient';
    const tenantId = patientUpload ? requestedTenantId : req.auth!.tenantId;
    const uploadedBy = patientUpload ? null : req.auth!.sub;
    if (!tenantId || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(tenantId) || (!patientUpload && requestedTenantId && requestedTenantId !== tenantId)) return res.status(403).json({error:'Tenant access denied'});
    if(patientUpload && (!['image/jpeg','image/png','application/pdf'].includes(mimeType)||!Number.isInteger(fileSizeBytes)||fileSizeBytes<1||fileSizeBytes>10485760))return res.status(400).json({error:'Upload a JPEG, PNG or PDF up to 10 MB.'});
    if(patientUpload) {
      const {data:tenant,error}=await sb.from('patient_portal_settings').select('tenant_id').eq('tenant_id',tenantId).eq('published',true).eq('accepting_requests',true).maybeSingle();
      const {data:binding}=await sb.from('patient_subject_bindings').select('patient_id').eq('subject',req.auth!.sub).maybeSingle();
      if(!binding)return res.status(409).json({error:'Patient identity requires reviewed migration'});
      if(error || !tenant) return res.status(400).json({error:'Valid receiving pharmacy required'});
    }
    if (!fileName || !mimeType || !fileSizeBytes || !tenantId) {
      return res.status(400).json({ error: 'fileName, mimeType, fileSizeBytes, and tenantId are required.' });
    }

    // Build a structured R2 key: tenant/retention/year-month/uuid-filename
    const date = new Date();
    const ym = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const uuid = crypto.randomUUID();
    const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const r2Key = patientUpload ? `patient/${req.auth!.sub}/${uuid}-${safeFileName}` : `${tenantId}/${retentionClass}/${ym}/${uuid}-${safeFileName}`;

    // Create signed PUT URL (expires in 15 minutes)
    const command = new PutObjectCommand({
      Bucket:        R2_BUCKET,
      Key:           r2Key,
      ContentType:   mimeType,
      ContentLength: fileSizeBytes,
      Metadata: {
        'tenant-id':        tenantId,
        'uploaded-by':      uploadedBy ?? 'unknown',
        'retention-class':  retentionClass,
        'original-name':    fileName,
      },
    });

    const uploadUrl = await getSignedUrl(r2, command, { expiresIn: 900 });

    // Pre-register the file in Supabase with status 'pending'
    let fileId = uuid; // fallback if no Supabase
    if (sb) {
      const { data: fileRecord, error: dbErr } = await sb.from('files').insert({
        id:              uuid,
        tenant_id:       tenantId,
        uploaded_by:     uploadedBy ?? null,
        original_name:   fileName,
        r2_key:          r2Key,
        mime_type:       mimeType,
        size_bytes:      fileSizeBytes,
        status:          'pending',
        retention_class: retentionClass,
        reference_type:  referenceType ?? null,
        reference_id:    referenceId   ?? null,
      }).select('id').single();

      if (dbErr) return res.status(503).json({error:'Could not register file ownership'});
      else fileId = fileRecord?.id ?? uuid;
    }

    return res.json({ uploadUrl, fileId, r2Key });
  } catch (err: any) {
    console.error(JSON.stringify({event:'server_operation_failed'}));
    return res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/files/upload-complete
 * Mark a file record as active after upload confirmation.
 * Body: { fileId }
 */
app.post('/api/files/upload-complete', async (req, res) => {
  try {
    const sb = getSupabaseAdmin();
    const { fileId } = req.body;

    if (!fileId) return res.status(400).json({ error: 'fileId is required.' });

    if (!sb) return res.status(503).json({error:'File metadata storage unavailable'});
    const r2=getR2Client();if(!r2)return res.status(503).json({error:'File storage unavailable'});
    let lookup=sb.from('files').select('*').eq('id',fileId);
    lookup=req.auth!.role==='patient'?lookup.like('r2_key',`patient/${req.auth!.sub}/%`):lookup.eq('tenant_id',req.auth!.tenantId!).eq('uploaded_by',req.auth!.sub);
    const {data:file,error}=await lookup.single();if(error||!file)return res.status(404).json({error:'File not found'});
    if(file.status!=='pending'&&file.status!=='active')return res.status(409).json({error:'File is not available for confirmation'});
    if(file.status==='active')return res.json({success:true,fileId});
    const originalKey=file.r2_key;
    const head=await r2.send(new HeadObjectCommand({Bucket:R2_BUCKET,Key:originalKey}));
    if(Number(head.ContentLength)!==Number(file.size_bytes)||head.ContentType!==file.mime_type)return res.status(409).json({error:'Uploaded file does not match the registered size and type'});
    if(req.auth!.role==='patient'){
      if(!head.ETag)return res.status(503).json({error:'Storage integrity evidence unavailable'});
      const confirmedKey=`patient/${req.auth!.sub}/confirmed-${crypto.randomUUID()}`;
      await r2.send(new CopyObjectCommand({Bucket:R2_BUCKET,Key:confirmedKey,CopySource:`${R2_BUCKET}/${originalKey.split('/').map(encodeURIComponent).join('/')}`,CopySourceIfMatch:head.ETag}));
      file.r2_key=confirmedKey;
      const object=await r2.send(new GetObjectCommand({Bucket:R2_BUCKET,Key:file.r2_key,Range:'bytes=0-7'}));const bytes=Buffer.from(await object.Body!.transformToByteArray());
      const valid=file.mime_type==='application/pdf'?bytes.subarray(0,5).toString()==='%PDF-':file.mime_type==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):file.mime_type==='image/jpeg'&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
      if(!valid)return res.status(400).json({error:'File content does not match its declared type'});
    }
    const {error:write}=await sb.from('files').update({status:'active',r2_key:file.r2_key}).eq('id',file.id).eq('status','pending').eq('r2_key',originalKey).select('id').single();if(write)return res.status(503).json({error:'Upload confirmation could not be stored'});
    const downloadUrl=await getSignedUrl(r2,new GetObjectCommand({Bucket:R2_BUCKET,Key:file.r2_key,ResponseContentDisposition:'attachment'}),{expiresIn:300});
    return res.json({ success: true, fileId, downloadUrl });
  } catch (err: any) {
    console.error(JSON.stringify({event:'server_operation_failed'}));
    return res.status(503).json({error:'Upload could not be confirmed. Retry or contact the pharmacy.'});
  }
});

/**
 * POST /api/files/download-url
 * Generate a time-limited signed download URL for a stored file.
 * Body: { fileId, expiresInSeconds? }
 */
app.post('/api/files/download-url', async (req, res) => {
  try {
    const r2 = getR2Client();
    const sb = getSupabaseAdmin();
    const { fileId, expiresInSeconds = 3600 } = req.body;

    if (!fileId) return res.status(400).json({ error: 'fileId is required.' });
    if (!r2)    return res.status(503).json({ error: 'R2 not configured.' });

    // Fetch r2_key from DB
    let r2Key = '';
    if (sb) {
      let query=sb.from('files').select('r2_key, status').eq('id', fileId);
      query=req.auth!.role==='patient'?query.like('r2_key',`patient/${req.auth!.sub}/%`):query.eq('tenant_id',req.auth!.tenantId!);
      const {data,error}=await query.single();
      if (error || !data) return res.status(404).json({ error: 'File not found.' });
      if (data.status !== 'active') return res.status(410).json({ error: 'File has been deleted.' });
      if(req.auth!.role==='staff'&&data.r2_key.startsWith('patient/')){
        if(!['Pharmacy Owner','Supervising Pharmacist'].includes(req.auth!.rankRole||''))return res.status(403).json({error:'Clinical review access required'});
        const {data:credential,error:credentialError}=await sb.from('clinical_authorizations').select('user_id').eq('tenant_id',req.auth!.tenantId!).eq('user_id',req.auth!.sub).eq('status','active').gte('expires_on',new Date().toISOString().slice(0,10)).maybeSingle();
        if(credentialError||!credential)return res.status(403).json({error:'Reviewed active clinical credential required'});
      }
      r2Key = data.r2_key;
    } else {
      return res.status(503).json({ error: 'Supabase not configured — cannot resolve fileId to R2 key.' });
    }

    const getCmd = new GetObjectCommand({ Bucket: R2_BUCKET, Key: r2Key,ResponseContentDisposition:'attachment' });
    const url = await getSignedUrl(r2, getCmd, { expiresIn: Math.min(300,Math.max(30,Number(expiresInSeconds)||300)) });

    return res.json({ url, expiresInSeconds:Math.min(300,Math.max(30,Number(expiresInSeconds)||300)) });
  } catch (err: any) {
    console.error(JSON.stringify({event:'server_operation_failed'}));
    return res.status(500).json({ error: err.message });
  }
});

// ─── Payment Gateway (Flutterwave) Subsystem ─────────────────────────────────

registerPosPaymentRoutes(app,getSupabaseAdmin);
// Legacy subscription charging accepted client-authored amounts and did not durably claim requests.
// Keep it explicitly unavailable until approved billing quotes are integrated; never simulate success.
app.post('/api/payments/initiate',(_req,res)=>res.status(503).json({error:'Legacy subscription checkout is unavailable. Use an approved billing process; no charge was initiated.'}));

/**
 * Poll Payment Status
 */
app.get('/api/payments/status/:referenceId', async (req, res) => {
  const { referenceId } = req.params;
  const sb = getSupabaseAdmin();
  if (!sb) return res.status(503).json({ error: 'DB not configured' });

  const { data, error } = await sb
    .from('subscription_payments')
    .select('*')
    .eq('transaction_reference', referenceId)
    .eq('user_id', req.auth!.sub)
    .single();

  if (error || !data) {
    return res.status(404).json({ error: 'Transaction reference not found' });
  }

  return res.json({
    success: true,
    referenceId: data.transaction_reference,
    status: data.status,
    amountUgx: data.amount,
    providerTxId: data.provider_transaction_id,
  });
});

/**
 * Webhook Callback Receiver (Flutterwave)
 */
app.post('/api/payments/webhook/flutterwave',async(req,res)=>{
 const signature=req.headers['verif-hash'];const secret=process.env.FLUTTERWAVE_WEBHOOK_SECRET;
 if(typeof signature!=='string'||!secret||Buffer.byteLength(signature)!==Buffer.byteLength(secret)||!crypto.timingSafeEqual(Buffer.from(signature),Buffer.from(secret)))return res.status(401).json({error:'Invalid signature'});
 try{
  const sb=getSupabaseAdmin();if(!sb||!process.env.FLUTTERWAVE_SECRET_KEY)throw new Error('Provider unavailable');
  const id=String(req.body?.data?.id||'');if(!/^\d+$/.test(id))throw new Error('Invalid transaction');
  const response=await fetch(`https://api.flutterwave.com/v3/transactions/${id}/verify`,{headers:{Authorization:`Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`},signal:AbortSignal.timeout(15000)});
  const verified=await response.json();const tx=verified.data;
  if(!response.ok||verified.status!=='success'||tx?.status!=='successful'||String(tx.id)!==id)throw new Error('Payment not verified');
  const {data:expected,error}=await sb.from('subscription_payments').select('*').eq('transaction_reference',tx.tx_ref).single();
  if(error||!expected||tx.currency!==expected.currency||Number(tx.amount)!==Number(expected.amount)||(expected.provider_transaction_id&&String(expected.provider_transaction_id)!==id))throw new Error('Stored payment mismatch');
  const {error:writeError}=await sb.from('subscription_payments').update({status:'SUCCESSFUL',provider_transaction_id:id,provider_response:{id,reference:tx.tx_ref,amount:tx.amount,currency:tx.currency,status:tx.status}}).eq('transaction_reference',tx.tx_ref).eq('status','PENDING');
  if(writeError)throw writeError;return res.json({acknowledged:true});
 }catch{return res.status(503).json({acknowledged:false,error:'Payment verification or durable update failed'});}
});


async function startServer(port = PORT) {
  app.use('/api', (_req,res)=>res.status(404).json({error:'API route not found'}));
  if (process.env.NODE_ENV !== 'production') {
    const configuredHmrPort = Number(process.env.VITE_HMR_PORT);
    const hmrPort = Number.isSafeInteger(configuredHmrPort) && configuredHmrPort > 0
      ? configuredHmrPort
      : port + 21678;
    const vite = await createViteServer({
      // Derive HMR from the HTTP port so simultaneous local pharmacy/patient
      // processes do not all contend for Vite's middleware-mode default port.
      server: { middlewareMode: true, hmr: { port: hmrPort } },
      appType: 'spa',
    });
    // Serve the patient React entry point at the same routes as production.
    app.get(['/patient', '/patient/*'], (req, _res, next) => {
      const queryIndex = req.url.indexOf('?');
      req.url = '/patient.html' + (queryIndex >= 0 ? req.url.slice(queryIndex) : '');
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.get(['/server.cjs','/server.cjs.map'],(_req,res)=>res.status(404).end());
    app.use(express.static(distPath));
    app.get(['/patient', '/patient/*', '/patient.html'], (_req, res) => {
      res.sendFile(path.join(distPath, 'patient.html'));
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(port, HOST, () => {
    console.log(JSON.stringify({event:'server_started',port}));
    console.log(`\nZenithRx is ready:\n  Pharmacy: http://localhost:${port}/\n  Patient:  http://localhost:${port}/patient\n`);
  });

  for(const signal of ['SIGTERM','SIGINT'] as const) process.once(signal,()=>{
    console.log(JSON.stringify({event:'server_stopping',signal}));
    server.close(()=>process.exit(0));
    setTimeout(()=>process.exit(1),25000).unref();
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE' && process.env.NODE_ENV !== 'production') {
      console.warn(`Port ${port} is already in use, trying ${port + 1}...`);
      void startServer(port + 1);
      return;
    }

    throw error;
  });
}

export { app };
if (process.env.ZENITHRX_NO_LISTEN !== 'true') startServer();
