import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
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

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const schemeSummarySchema = z.object({
  id: z.string().max(80),
  title: z.string().max(160),
  category: z.string().max(60),
  summary: z.string().max(500),
  minAge: z.number().optional(),
  maxAge: z.number().optional(),
  maxIncome: z.number().optional(),
  educationLevel: z.string().max(80).optional(),
  targetGroups: z.array(z.string().max(80)).max(12).optional(),
  documents: z.array(z.string().max(120)).max(12).optional(),
  isDemonstration: z.boolean().optional(),
});

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  language: z.enum(['en', 'te', 'hi']).default('en'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2000),
      }),
    )
    .max(12)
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
  activeSchemeId: z.string().max(80).optional(),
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

function mapGeminiError(error: unknown): { status: number; message: string; code: string } {
  const errObj = error as { status?: number; code?: string | number; message?: string };
  const rawMessage = errObj?.message || String(error);
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      code: 'MISSING_API_KEY',
      message: 'GEMINI_API_KEY is not configured on the server. Please configure it in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || status === 400 && rawMessage.toLowerCase().includes('api key')) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: 'The configured Gemini API key appears invalid. Please verify it in Settings > Secrets.',
    };
  }
  if (status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Gemini API permission denied. Please check your API key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Gemini API quota reached. Please retry shortly or check billing settings in Settings > Secrets.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    code: 'GEMINI_ERROR',
    message: 'Unable to reach the AI assistant right now. Please try again.',
  };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, geminiConfigured: Boolean(ai) });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  if (!ai) {
    res.status(503).json({
      code: 'MISSING_API_KEY',
      error: 'GEMINI_API_KEY is not configured on the server. Please configure it in Settings > Secrets.',
    });
    return;
  }

  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      code: 'INVALID_REQUEST',
      error: 'Please enter a valid question and try again.',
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
    .slice(-8)
    .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
    .join('\n');

  const systemInstruction = `You are GOVCONNECT AI, a helpful, clear, citizen-friendly Indian government services navigation assistant.

CRITICAL RULES:
1. Respond strictly in ${targetLanguage}. Every field in the JSON output (reply, disclaimerNote, suggestedFollowUps) must be written naturally in ${targetLanguage}.
2. Answer questions covering Indian government scheme discovery, eligibility guidelines, required documents, step-by-step application procedures, and official national portals (you may reference verified general gateways https://www.india.gov.in/ and https://www.myscheme.gov.in/).
3. ONLY recommend scheme IDs that exist in the provided demonstration catalog. Never invent new scheme IDs, fake portal URLs, fabricated benefit rupee amounts, or unverified official government eligibility rules.
4. Explicitly remind users that the catalog uses demonstration records and that official eligibility can ONLY be confirmed by the authorized government department/portal. Never claim official eligibility confirmation.
5. When a citizen profile is provided, thoughtfully tailor recommendations and explain how their self-reported age, income, education, category, state, occupation, or gender aligns or needs checking.
6. Keep replies concise, practical, warm, and accessible (clear short sentences or bullet-style lines separated by newlines without raw markdown headers).`;

  const prompt = `DEMONSTRATION SCHEME CATALOG:\n${catalogText}\n\n${profileContext}\n${activeSchemeContext}\n\nRECENT CONVERSATION:\n${historyText || '(Start of conversation)'}\n\nCURRENT USER QUESTION:\n${message}`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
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

    const parsedOutput = JSON.parse(rawText) as {
      reply?: string;
      recommendedSchemeIds?: string[];
      disclaimerNote?: string;
      suggestedFollowUps?: string[];
    };

    const filteredIds = (parsedOutput.recommendedSchemeIds ?? [])
      .filter((id) => typeof id === 'string' && validIds.has(id))
      .slice(0, 4);

    res.json({
      reply: typeof parsedOutput.reply === 'string' ? parsedOutput.reply : rawText,
      recommendedSchemeIds: filteredIds,
      disclaimerNote: typeof parsedOutput.disclaimerNote === 'string' ? parsedOutput.disclaimerNote : '',
      suggestedFollowUps: Array.isArray(parsedOutput.suggestedFollowUps)
        ? parsedOutput.suggestedFollowUps.filter((s) => typeof s === 'string').slice(0, 3)
        : [],
    });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ code: mapped.code, error: mapped.message });
  }
});

app.post('/api/search', async (req: Request, res: Response) => {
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
    const result = JSON.parse(rawText) as { matchedSchemeIds?: string[]; explanation?: string };
    const matchedIds = (result.matchedSchemeIds ?? [])
      .filter((id) => typeof id === 'string' && validIds.has(id))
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
