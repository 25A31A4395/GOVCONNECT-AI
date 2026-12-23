import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const schemeSummarySchema = z.object({
  id: z.string().max(100),
  title: z.string().max(240),
  category: z.string().max(80),
  summary: z.string().max(1000),
  minAge: z.number().optional(),
  maxAge: z.number().optional(),
  maxIncome: z.number().optional(),
  educationLevel: z.string().max(80).optional(),
  targetGroups: z.array(z.string().max(100)).max(15).optional(),
  documents: z.array(z.string().max(200)).max(15).optional(),
  isDemonstration: z.boolean().optional(),
});

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(3000),
  language: z.enum(['en', 'te', 'hi']).default('en'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(4000),
      }),
    )
    .max(16)
    .optional(),
  userProfile: z
    .object({
      age: z.number().min(0).max(120).optional(),
      annualIncome: z.number().min(0).max(100000000).optional(),
      education: z.string().max(80).optional(),
      category: z.string().max(60).optional(),
      state: z.string().max(80).optional(),
      occupation: z.string().max(80).optional(),
      gender: z.string().max(40).optional(),
    })
    .optional(),
  activeSchemeId: z.string().max(100).optional(),
  schemes: z.array(schemeSummarySchema).min(1).max(40),
});

const searchRequestSchema = z.object({
  query: z.string().trim().min(1).max(500),
  language: z.enum(['en', 'te', 'hi']).default('en'),
  schemes: z.array(schemeSummarySchema).min(1).max(40),
});

const languageNameMap: Record<'en' | 'te' | 'hi', string> = {
  en: 'English',
  te: 'Telugu (తెలుగు)',
  hi: 'Hindi (हिन्दी)',
};

function safeParseJsonObject(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = JSON.parse(trimmed);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    const fenced = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      const parsed = JSON.parse(fenced);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
}

function mapGeminiError(error: unknown): { status: number; message: string; code: string } {
  const errObj = error as { status?: number; code?: string | number; message?: string };
  const rawMessage = errObj?.message || String(error);
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;
  const lowerMsg = rawMessage.toLowerCase();

  // Log status and safe message excerpt on server (never print API keys)
  console.error('[Gemini API error]', {
    status,
    code: errObj?.code,
    message: rawMessage.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED]').slice(0, 300),
  });

  if (!process.env.GEMINI_API_KEY?.trim()) {
    return {
      status: 503,
      code: 'MISSING_API_KEY',
      message: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
    };
  }
  if (status === 402 || lowerMsg.includes('prepayment credits are depleted') || lowerMsg.includes('billing')) {
    return {
      status: 402,
      code: 'PAYMENT_REQUIRED',
      message:
        'Gemini API billing credits are depleted for the configured key. Add credits or select an active billing-enabled API key in AI Studio Billing / Settings > Secrets.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || (status === 400 && lowerMsg.includes('api key'))) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: 'The configured Gemini API key is invalid. Please update it in Settings > Secrets.',
    };
  }
  if (status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Gemini API permission denied. Please verify your API key and enabled APIs in Settings > Secrets.',
    };
  }
  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'The configured Gemini model was not found. Please check server model configuration.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Gemini API rate limit or quota reached. Please wait a moment and try again, or check billing in Settings > Secrets.',
    };
  }
  if (lowerMsg.includes('fetch failed') || lowerMsg.includes('timeout') || lowerMsg.includes('enotfound')) {
    return {
      status: 504,
      code: 'NETWORK_ERROR',
      message: 'Network timeout while contacting Gemini API. Please check your connection and retry.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    code: 'GEMINI_ERROR',
    message: 'Unable to generate an AI response right now. Please try again in a moment.',
  };
}

// Handle malformed JSON request bodies cleanly
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: express.NextFunction) => {
  if (err && err.type === 'entity.parse.failed') {
    res.status(400).json({ code: 'INVALID_JSON', error: 'Malformed JSON request body.' });
    return;
  }
  next(err);
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()), model: 'gemini-helium' });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      code: 'MISSING_API_KEY',
      error: 'GEMINI_API_KEY is not configured on the server. Please configure it in Settings > Secrets.',
    });
    return;
  }

  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    console.warn('[Chat validation failed]', parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
    res.status(400).json({
      code: 'INVALID_REQUEST',
      error: 'Your message could not be processed. Please shorten it and try again.',
    });
    return;
  }

  const { message, language, history = [], userProfile, activeSchemeId, schemes } = parsed.data;
  const targetLanguage = languageNameMap[language];
  const validIds = new Set(schemes.map((s) => s.id));
  const activeScheme = activeSchemeId ? schemes.find((s) => s.id === activeSchemeId) : undefined;

  const catalogText = schemes
    .map(
      (s) =>
        `ID: ${s.id} | Title: ${s.title} | Category: ${s.category} | Summary: ${s.summary} | Age: ${s.minAge ?? 'any'}-${s.maxAge ?? 'any'} | MaxIncomeINR: ${s.maxIncome ?? 'none'} | Education: ${s.educationLevel ?? 'any'} | Groups: ${(s.targetGroups ?? []).join(', ') || 'all'} | Docs: ${(s.documents ?? []).join(', ')}`,
    )
    .join('\n');

  const profileContext = userProfile
    ? `Citizen profile (self-reported): Age=${userProfile.age ?? 'unspecified'}, AnnualIncomeINR=${userProfile.annualIncome ?? 'unspecified'}, Education=${userProfile.education || 'unspecified'}, Category=${userProfile.category || 'unspecified'}, State=${userProfile.state || 'unspecified'}, Occupation=${userProfile.occupation || 'unspecified'}, Gender=${userProfile.gender || 'unspecified'}.`
    : 'Citizen profile: not yet provided.';

  const activeSchemeContext = activeScheme
    ? `Currently viewed scheme in Eligibility Checker: ${activeScheme.title} (ID: ${activeScheme.id}, Category: ${activeScheme.category}). Prioritize answering in context of this scheme when the user asks "this scheme", "am I eligible", "documents", "how to apply", or "portal".`
    : 'Currently viewed scheme: none.';

  const historyText = history
    .slice(-10)
    .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text.slice(0, 1500)}`)
    .join('\n');

  const systemInstruction = `You are GOVCONNECT AI, a helpful, clear, citizen-friendly Indian government services navigation assistant.

CRITICAL RULES:
1. Respond strictly in ${targetLanguage}. Every field in the JSON output (reply, disclaimerNote, suggestedFollowUps) must be written naturally in ${targetLanguage}.
2. Answer questions covering Indian government scheme discovery, eligibility guidelines, required documents, step-by-step application procedures, and official national portals (you may reference verified general gateways https://www.india.gov.in/ and https://www.myscheme.gov.in/).
3. ONLY recommend scheme IDs that exist in the provided demonstration catalog. Never invent new scheme IDs, fake portal URLs, fabricated benefit rupee amounts, or unverified official government eligibility rules.
4. Explicitly remind users that the catalog uses demonstration records and that official eligibility can ONLY be confirmed by the authorized government department/portal. Never claim official eligibility confirmation.
5. When a citizen profile is provided, thoughtfully tailor recommendations and explain how their self-reported age, income, education, category, state, occupation, or gender aligns or needs checking.
6. Maintain conversation context from RECENT CONVERSATION so follow-up questions are answered accurately.
7. Keep replies concise, practical, warm, and accessible (clear short sentences or bullet-style lines separated by newlines without raw markdown headers).`;

  const prompt = `DEMONSTRATION SCHEME CATALOG:\n${catalogText}\n\n${profileContext}\n${activeSchemeContext}\n\nRECENT CONVERSATION:\n${historyText || '(Start of conversation)'}\n\nCURRENT USER QUESTION:\n${message}`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: `Clear, helpful response in ${targetLanguage} referencing relevant demonstration schemes and explaining next steps.`,
            },
            recommendedSchemeIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Exact IDs from the provided demonstration scheme catalog that best match the user request (0 to 4 items).',
            },
            disclaimerNote: {
              type: 'string',
              description: `One concise sentence in ${targetLanguage} reminding that this is preliminary guidance based on demonstration data, not official eligibility confirmation.`,
            },
            suggestedFollowUps: {
              type: 'array',
              items: { type: 'string' },
              description: `2 to 3 short follow-up questions in ${targetLanguage}.`,
            },
          },
          required: ['reply', 'recommendedSchemeIds', 'disclaimerNote', 'suggestedFollowUps'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '';
    if (!rawText) {
      throw new Error('Empty model response');
    }

    const parsedOutput = safeParseJsonObject(rawText);
    if (!parsedOutput) {
      res.json({
        reply: rawText,
        recommendedSchemeIds: [],
        disclaimerNote: '',
        suggestedFollowUps: [],
      });
      return;
    }

    const rawIds = Array.isArray(parsedOutput.recommendedSchemeIds)
      ? parsedOutput.recommendedSchemeIds
      : [];
    const filteredIds = rawIds
      .filter((id): id is string => typeof id === 'string' && validIds.has(id))
      .slice(0, 4);

    const rawFollowUps = Array.isArray(parsedOutput.suggestedFollowUps)
      ? parsedOutput.suggestedFollowUps
      : [];

    res.json({
      reply: typeof parsedOutput.reply === 'string' && parsedOutput.reply.trim() ? parsedOutput.reply : rawText,
      recommendedSchemeIds: filteredIds,
      disclaimerNote: typeof parsedOutput.disclaimerNote === 'string' ? parsedOutput.disclaimerNote : '',
      suggestedFollowUps: rawFollowUps.filter((s): s is string => typeof s === 'string').slice(0, 3),
    });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ code: mapped.code, error: mapped.message });
  }
});

app.post('/api/search', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      code: 'MISSING_API_KEY',
      error: 'GEMINI_API_KEY is not configured on the server. Please configure it in Settings > Secrets.',
    });
    return;
  }

  const parsed = searchRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Invalid search query.' });
    return;
  }

  const { query, language, schemes } = parsed.data;
  const targetLanguage = languageNameMap[language];
  const validIds = new Set(schemes.map((s) => s.id));

  const catalogText = schemes
    .map((s) => `ID: ${s.id} | Title: ${s.title} | Category: ${s.category} | Summary: ${s.summary}`)
    .join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Catalog:\n${catalogText}\n\nUser search query: ${query}`,
      system_instruction: `Rank the matching demonstration schemes for the user's natural language query. Return ONLY exact IDs from the catalog sorted by relevance, plus a single concise explanation sentence in ${targetLanguage}. Do not invent schemes or official rules.`,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            matchedSchemeIds: {
              type: 'array',
              items: { type: 'string' },
            },
            explanation: {
              type: 'string',
            },
          },
          required: ['matchedSchemeIds', 'explanation'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '{}';
    const result = safeParseJsonObject(rawText) || {};
    const rawMatched = Array.isArray(result.matchedSchemeIds) ? result.matchedSchemeIds : [];
    const matchedIds = rawMatched
      .filter((id): id is string => typeof id === 'string' && validIds.has(id))
      .slice(0, 14);

    res.json({
      matchedSchemeIds: matchedIds,
      explanation: typeof result.explanation === 'string' ? result.explanation : '',
    });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ code: mapped.code, error: mapped.message });
  }
});

// ---- On-Screen OTP Auth & Scoped Demo Session Store ----
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const ALLOW_PREVIEW_OTP = process.env.ALLOW_PREVIEW_OTP !== 'false';

interface OtpChallenge {
  id: string;
  email: string;
  displayName: string;
  otpHash: Buffer;
  expiresAt: number;
  attempts: number;
}

interface SessionUser {
  uid: string;
  email: string;
  displayName: string;
}

interface DemoProfile {
  uid: string;
  displayName: string;
  email: string;
  preferredLanguage: 'en' | 'te' | 'hi';
  age?: number;
  annualIncome?: number;
  education?: string;
  category?: string;
  state?: string;
  occupation?: string;
  gender?: string;
}

interface DemoSavedScheme {
  ownerId: string;
  schemeId: string;
  schemeTitle: string;
  category: string;
  eligibilityResult: 'eligible' | 'potentially_eligible' | 'not_eligible' | 'unchecked';
  savedAt: string;
}

interface DemoApplication {
  id: string;
  ownerId: string;
  schemeId: string;
  schemeTitle: string;
  category: string;
  status: 'not_started' | 'applied' | 'under_review' | 'approved' | 'rejected';
  eligibilityStatus: 'eligible' | 'potentially_eligible' | 'not_eligible' | 'unchecked';
  notes: string;
  referenceNumber: string;
  createdAt: string;
  updatedAt: string;
}

interface DemoUserStore {
  profile: DemoProfile;
  savedSchemes: Map<string, DemoSavedScheme>;
  applications: Map<string, DemoApplication>;
}

const otpChallenges = new Map<string, OtpChallenge>();
const otpRateTracker = new Map<string, number[]>();
const revokedTokens = new Set<string>();
const demoUsers = new Map<string, DemoUserStore>();

function hashOtp(challengeId: string, otp: string): Buffer {
  return crypto
    .createHash('sha256')
    .update(`${challengeId}:${otp}:${SESSION_SECRET}`)
    .digest();
}

function deriveOtpUid(email: string): string {
  const digest = crypto.createHash('sha256').update(email.toLowerCase()).digest('hex').slice(0, 20);
  return `otp-${digest}`;
}

function pruneExpiredChallenges(): void {
  const now = Date.now();
  for (const [id, ch] of otpChallenges.entries()) {
    if (ch.expiresAt <= now) {
      otpChallenges.delete(id);
    }
  }
  for (const [key, timestamps] of otpRateTracker.entries()) {
    const recent = timestamps.filter((t) => now - t < 60_000);
    if (recent.length === 0) {
      otpRateTracker.delete(key);
    } else {
      otpRateTracker.set(key, recent);
    }
  }
}

function signSessionToken(user: SessionUser): string {
  const payload = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    jti: crypto.randomBytes(12).toString('hex'),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(authHeader?: string): (SessionUser & { jti: string }) | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      uid?: string;
      email?: string;
      displayName?: string;
      jti?: string;
      exp?: number;
    };
    if (
      !parsed.uid ||
      !parsed.email ||
      !parsed.displayName ||
      !parsed.jti ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now() ||
      revokedTokens.has(parsed.jti)
    ) {
      return null;
    }
    return {
      uid: parsed.uid,
      email: parsed.email,
      displayName: parsed.displayName,
      jti: parsed.jti,
    };
  } catch {
    return null;
  }
}

function getOrCreateDemoStore(user: SessionUser, preferredLanguage: 'en' | 'te' | 'hi' = 'en'): DemoUserStore {
  let store = demoUsers.get(user.uid);
  if (!store) {
    store = {
      profile: {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        preferredLanguage,
      },
      savedSchemes: new Map(),
      applications: new Map(),
    };
    demoUsers.set(user.uid, store);
  }
  return store;
}

function serializeDemoStore(store: DemoUserStore) {
  return {
    profile: store.profile,
    savedSchemes: Array.from(store.savedSchemes.values()),
    applications: Array.from(store.applications.values()),
  };
}

const otpRequestSchema = z.object({
  email: z.string().trim().email().max(160),
  fullName: z.string().trim().max(100).optional(),
  language: z.enum(['en', 'te', 'hi']).optional(),
});

const otpVerifySchema = z.object({
  challengeId: z.string().trim().min(10).max(80),
  email: z.string().trim().email().max(160),
  otp: z.string().trim().regex(/^\d{6}$/),
  language: z.enum(['en', 'te', 'hi']).optional(),
});

const safeIdParamSchema = z.string().trim().regex(/^[a-zA-Z0-9_-]{1,80}$/);

const demoProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(100),
  preferredLanguage: z.enum(['en', 'te', 'hi']),
  age: z.number().min(0).max(120).optional(),
  annualIncome: z.number().min(0).max(100000000).optional(),
  education: z.string().trim().max(80).optional(),
  category: z.string().trim().max(60).optional(),
  state: z.string().trim().max(80).optional(),
  occupation: z.string().trim().max(80).optional(),
  gender: z.string().trim().max(40).optional(),
});

const demoSavedSchema = z.object({
  schemeTitle: z.string().trim().min(1).max(160),
  category: z.string().trim().min(1).max(60),
  eligibilityResult: z.enum(['eligible', 'potentially_eligible', 'not_eligible', 'unchecked']),
});

const demoAppSchema = z.object({
  schemeId: safeIdParamSchema,
  schemeTitle: z.string().trim().min(1).max(160),
  category: z.string().trim().min(1).max(60),
  status: z.enum(['not_started', 'applied', 'under_review', 'approved', 'rejected']),
  eligibilityStatus: z.enum(['eligible', 'potentially_eligible', 'not_eligible', 'unchecked']),
  notes: z.string().max(600).default(''),
  referenceNumber: z.string().max(80).default(''),
});

const demoAppPatchSchema = z.object({
  status: z.enum(['not_started', 'applied', 'under_review', 'approved', 'rejected']),
  notes: z.string().max(600).default(''),
  referenceNumber: z.string().max(80).default(''),
});

app.post('/api/auth/otp/request', (req: Request, res: Response) => {
  pruneExpiredChallenges();
  if (!ALLOW_PREVIEW_OTP) {
    res.status(403).json({ code: 'OTP_DISABLED', error: 'On-screen preview OTP is disabled.' });
    return;
  }

  const parsed = otpRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Please enter a valid email address.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const now = Date.now();
  const recent = (otpRateTracker.get(email) || []).filter((t) => now - t < 60_000);
  if (recent.length >= 6) {
    res.status(429).json({
      code: 'RATE_LIMITED',
      error: 'Too many OTP requests for this email. Please wait a minute and try again.',
    });
    return;
  }
  recent.push(now);
  otpRateTracker.set(email, recent);

  const challengeId = crypto.randomBytes(16).toString('hex');
  const otp = crypto.randomInt(100000, 1000000).toString();
  const displayName =
    parsed.data.fullName && parsed.data.fullName.length >= 2
      ? parsed.data.fullName.slice(0, 100)
      : email.split('@')[0].slice(0, 100) || 'Citizen';

  const expiresAt = now + OTP_TTL_MS;
  otpChallenges.set(challengeId, {
    id: challengeId,
    email,
    displayName,
    otpHash: hashOtp(challengeId, otp),
    expiresAt,
    attempts: 0,
  });

  res.json({
    challengeId,
    email,
    expiresAt,
    previewOtp: otp,
    mode: 'preview',
  });
});

app.post('/api/auth/otp/verify', (req: Request, res: Response) => {
  pruneExpiredChallenges();
  const parsed = otpVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 'INVALID_OTP', error: 'Enter the 6-digit verification code.' });
    return;
  }

  const { challengeId, otp } = parsed.data;
  const email = parsed.data.email.toLowerCase();
  const challenge = otpChallenges.get(challengeId);

  if (!challenge || challenge.email !== email || challenge.expiresAt <= Date.now()) {
    otpChallenges.delete(challengeId);
    res.status(400).json({
      code: 'OTP_EXPIRED',
      error: 'This OTP has expired or is invalid. Please request a new code.',
    });
    return;
  }

  challenge.attempts += 1;
  const candidateHash = hashOtp(challengeId, otp);
  if (!crypto.timingSafeEqual(candidateHash, challenge.otpHash)) {
    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
      otpChallenges.delete(challengeId);
      res.status(400).json({
        code: 'OTP_LOCKED',
        error: 'Too many incorrect attempts. Please request a new OTP.',
      });
      return;
    }
    res.status(400).json({
      code: 'OTP_MISMATCH',
      error: `Incorrect OTP. ${OTP_MAX_ATTEMPTS - challenge.attempts} attempt(s) remaining.`,
    });
    return;
  }

  // Single-use OTP: invalidate immediately
  otpChallenges.delete(challengeId);

  const uid = deriveOtpUid(email);
  const existingStore = demoUsers.get(uid);
  const displayName = existingStore?.profile.displayName || challenge.displayName;
  const user: SessionUser = { uid, email, displayName };
  const store = getOrCreateDemoStore(user, parsed.data.language || 'en');
  const token = signSessionToken(user);

  res.json({
    token,
    user: { ...user, authMode: 'otp' as const },
    ...serializeDemoStore(store),
  });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (session) {
    revokedTokens.add(session.jti);
  }
  res.json({ ok: true });
});

app.get('/api/session/data', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Sign in required.' });
    return;
  }
  const store = getOrCreateDemoStore(session);
  res.json({
    user: { uid: session.uid, email: session.email, displayName: store.profile.displayName, authMode: 'otp' as const },
    ...serializeDemoStore(store),
  });
});

app.put('/api/session/profile', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Sign in required.' });
    return;
  }
  const parsed = demoProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Invalid profile data.' });
    return;
  }
  const store = getOrCreateDemoStore(session, parsed.data.preferredLanguage);
  store.profile = {
    uid: session.uid,
    email: session.email,
    displayName: parsed.data.displayName,
    preferredLanguage: parsed.data.preferredLanguage,
    age: parsed.data.age,
    annualIncome: parsed.data.annualIncome,
    education: parsed.data.education || '',
    category: parsed.data.category || '',
    state: parsed.data.state || '',
    occupation: parsed.data.occupation || '',
    gender: parsed.data.gender || '',
  };
  res.json({ profile: store.profile });
});

app.put('/api/session/saved/:schemeId', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Sign in required.' });
    return;
  }
  const idParsed = safeIdParamSchema.safeParse(req.params.schemeId);
  const bodyParsed = demoSavedSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Invalid scheme data.' });
    return;
  }
  const store = getOrCreateDemoStore(session);
  const schemeId = idParsed.data;
  const existing = store.savedSchemes.get(schemeId);
  const record: DemoSavedScheme = {
    ownerId: session.uid,
    schemeId,
    schemeTitle: bodyParsed.data.schemeTitle,
    category: bodyParsed.data.category,
    eligibilityResult: bodyParsed.data.eligibilityResult,
    savedAt: existing?.savedAt || new Date().toISOString(),
  };
  store.savedSchemes.set(schemeId, record);
  res.json({ savedScheme: record });
});

app.delete('/api/session/saved/:schemeId', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Sign in required.' });
    return;
  }
  const idParsed = safeIdParamSchema.safeParse(req.params.schemeId);
  if (!idParsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Invalid scheme ID.' });
    return;
  }
  const store = getOrCreateDemoStore(session);
  store.savedSchemes.delete(idParsed.data);
  res.json({ ok: true });
});

app.put('/api/session/applications/:appId', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Sign in required.' });
    return;
  }
  const idParsed = safeIdParamSchema.safeParse(req.params.appId);
  const bodyParsed = demoAppSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Invalid application data.' });
    return;
  }
  const store = getOrCreateDemoStore(session);
  const appId = idParsed.data;
  const now = new Date().toISOString();
  const existing = store.applications.get(appId);
  const record: DemoApplication = {
    id: appId,
    ownerId: session.uid,
    schemeId: bodyParsed.data.schemeId,
    schemeTitle: bodyParsed.data.schemeTitle,
    category: bodyParsed.data.category,
    status: bodyParsed.data.status,
    eligibilityStatus: bodyParsed.data.eligibilityStatus,
    notes: bodyParsed.data.notes,
    referenceNumber: bodyParsed.data.referenceNumber,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  store.applications.set(appId, record);
  res.json({ application: record });
});

app.patch('/api/session/applications/:appId', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Sign in required.' });
    return;
  }
  const idParsed = safeIdParamSchema.safeParse(req.params.appId);
  const bodyParsed = demoAppPatchSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Invalid application update.' });
    return;
  }
  const store = getOrCreateDemoStore(session);
  const existing = store.applications.get(idParsed.data);
  if (!existing || existing.ownerId !== session.uid) {
    res.status(404).json({ code: 'NOT_FOUND', error: 'Application not found.' });
    return;
  }
  const updated: DemoApplication = {
    ...existing,
    status: bodyParsed.data.status,
    notes: bodyParsed.data.notes,
    referenceNumber: bodyParsed.data.referenceNumber,
    updatedAt: new Date().toISOString(),
  };
  store.applications.set(idParsed.data, updated);
  res.json({ application: updated });
});

app.delete('/api/session/applications/:appId', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Sign in required.' });
    return;
  }
  const idParsed = safeIdParamSchema.safeParse(req.params.appId);
  if (!idParsed.success) {
    res.status(400).json({ code: 'INVALID_REQUEST', error: 'Invalid application ID.' });
    return;
  }
  const store = getOrCreateDemoStore(session);
  store.applications.delete(idParsed.data);
  res.json({ ok: true });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GOVCONNECT AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
