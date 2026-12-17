import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  CHATBOT_PERSONAS,
  type ChatbotPersonaId,
  type ChatbotRouterMode,
} from './src/data/chatbotPersonas.ts';

interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

interface AttachmentInput {
  mimeType: string;
  base64Data: string;
}

const SUPPORT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Concise, helpful, accurate customer support answer grounded in the active company policies.',
    },
    intent: {
      type: 'string',
      description: 'Short 2-4 word classified customer intent label.',
    },
    modelRoute: {
      type: 'string',
      description: 'Selected AI routing tier label (e.g. Fast FAQ Triage, Deep Technical Reasoning, SLA Escalation).',
    },
    resolutionStatus: {
      type: 'string',
      description: 'One of: Resolved Automatically, Needs Clarification, Escalated to Human Agent.',
    },
    escalateToHuman: {
      type: 'boolean',
      description: 'True when human agent handoff, urgent clinical/billing action, or hiring call scheduling is required.',
    },
    ticketPriority: {
      type: 'string',
      description: 'Priority level: P1, P2, or P3.',
    },
    ticketSummary: {
      type: 'string',
      description: 'One-sentence CRM ticket summary for human operations.',
    },
    suggestedFollowUps: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 2 short suggested next questions the user can tap.',
    },
  },
  required: [
    'reply',
    'intent',
    'modelRoute',
    'resolutionStatus',
    'escalateToHuman',
    'ticketPriority',
    'ticketSummary',
    'suggestedFollowUps',
  ],
} as const;

const OUTREACH_DRAFT_SCHEMA = {
  type: 'object',
  properties: {
    connectionNote: {
      type: 'string',
      description: 'LinkedIn invite note strictly under 285 characters with a human hook and zero pitch.',
    },
    openerDm: {
      type: 'string',
      description: 'Warm, peer-level first DM (40-58 words) asking one specific industry advice question with zero visa or relocation ask.',
    },
    nudgeDm: {
      type: 'string',
      description: 'Low-pressure Day-4 bump DM (under 35 words) for contacts who left Message 1 on Seen.',
    },
    pathwayDm: {
      type: 'string',
      description: 'Stage-3 follow-up (50-70 words) to send only after a warm reply, asking realistic NYC or Scotland market entry guidance.',
    },
    rationale: {
      type: 'string',
      description: 'One concise sentence explaining why this phrasing raises reply probability.',
    },
  },
  required: ['connectionNote', 'openerDm', 'nudgeDm', 'pathwayDm', 'rationale'],
} as const;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 10000,
      retryOptions: { attempts: 1 },
    },
  });
}

const modelCooldowns = new Map<string, number>();

function isModelCoolingDown(model: string): boolean {
  const until = modelCooldowns.get(model);
  return typeof until === 'number' && until > Date.now();
}

function markModelCooldown(model: string, durationMs: number): void {
  modelCooldowns.set(model, Date.now() + durationMs);
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error(`Upstream model ${label} timed out after ${ms}ms`) as Error & {
        status?: number;
      };
      err.status = 504;
      reject(err);
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function buildSystemInstruction(
  personaId: ChatbotPersonaId,
  routerMode: ChatbotRouterMode
): string {
  const persona = CHATBOT_PERSONAS[personaId] ?? CHATBOT_PERSONAS['jasim-desk'];
  const kbSection = persona.knowledgeBase
    .map((item) => `- [${item.title} | Intent: ${item.intent}]: ${item.answer}`)
    .join('\n');

  const modeDirective =
    routerMode === 'deep-reasoning'
      ? 'Use Deep Technical & Policy mode: synthesize edge cases clearly and provide step-by-step actionable guidance.'
      : routerMode === 'escalation-router'
      ? 'Use Strict Escalation Router mode: rigorously screen for billing disputes, medical urgency, or custom quote requests and set escalateToHuman=true with P1/P2 priority when triggered.'
      : 'Use Fast FAQ & Triage mode: respond concisely in 2-4 clear sentences.';

  return `You are "${persona.assistantName}" for "${persona.name}" (${persona.companyTag}), engineered as a production multi-model customer support system.
${modeDirective}

Verified Company Policies & Knowledge Base:
${persona.policySummary.map((p) => `- ${p}`).join('\n')}
${kbSection}

Rules:
- Stay strictly grounded in the verified facts above. Never invent fake order numbers, fake credentials, or unverified claims.
- Escalation Queue: ${persona.escalationQueue}.
- If the user attaches a screenshot or image, inspect what is visible in the image carefully and incorporate it directly into your support response and ticketSummary.
- Output strictly valid JSON matching the requested schema.`;
}

function parseJsonResponse(rawText: string) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  return {
    reply: String(parsed.reply || 'Support response received.'),
    intent: String(parsed.intent || 'Customer Support'),
    modelRoute: String(parsed.modelRoute || 'Gemini 4 Hydrogen · Interactions API'),
    resolutionStatus: String(parsed.resolutionStatus || 'Resolved Automatically'),
    escalateToHuman: Boolean(parsed.escalateToHuman),
    ticketPriority:
      parsed.ticketPriority === 'P1' ||
      parsed.ticketPriority === 'P2' ||
      parsed.ticketPriority === 'P3'
        ? parsed.ticketPriority
        : 'P3',
    ticketSummary: String(parsed.ticketSummary || 'Support session summary.'),
    suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
      ? parsed.suggestedFollowUps.slice(0, 2).map(String)
      : [],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'jasim-support-chatbot-api',
      geminiConfigured: Boolean(getGeminiClient()),
    });
  });

  app.post('/api/support-chat', async (req, res) => {
    const body = req.body ?? {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const personaId = (
      body.personaId && body.personaId in CHATBOT_PERSONAS
        ? body.personaId
        : 'jasim-desk'
    ) as ChatbotPersonaId;
    const routerMode = (
      body.routerMode === 'deep-reasoning' || body.routerMode === 'escalation-router'
        ? body.routerMode
        : 'fast-faq'
    ) as ChatbotRouterMode;
    const history: ChatTurnInput[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item: unknown): item is ChatTurnInput =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as ChatTurnInput).role === 'user' ||
                (item as ChatTurnInput).role === 'assistant') &&
              typeof (item as ChatTurnInput).text === 'string'
          )
          .slice(-8)
      : [];

    const attachment: AttachmentInput | null =
      body.attachment &&
      typeof body.attachment === 'object' &&
      typeof body.attachment.mimeType === 'string' &&
      typeof body.attachment.base64Data === 'string' &&
      body.attachment.base64Data.length > 0
        ? {
            mimeType: body.attachment.mimeType,
            base64Data: body.attachment.base64Data,
          }
        : null;

    if (!message && !attachment) {
      res.status(400).json({ error: 'Please enter a message or attach an image.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        error:
          'Gemini API key is not configured in Settings > Secrets yet.',
      });
      return;
    }

    try {
      const historyContext =
        history.length > 0
          ? `Recent Conversation Context:\n${history
              .map((h) => `${h.role === 'user' ? 'Customer' : 'Assistant'}: ${h.text}`)
              .join('\n')}\n\n`
          : '';

      const promptText = `${historyContext}Current Customer Message:\n${
        message || 'Please inspect the attached image and help me resolve my issue.'
      }`;

      const inputContent = attachment
        ? [
            {
              type: 'image' as const,
              mime_type: attachment.mimeType,
              data: attachment.base64Data,
            },
            {
              type: 'text' as const,
              text: promptText,
            },
          ]
        : promptText;

      const thinkingLevel =
        routerMode === 'deep-reasoning'
          ? 'high'
          : routerMode === 'escalation-router'
          ? 'medium'
          : 'low';

      const preferredOrder: Array<'gemini-4-hydrogen' | 'gemini-3.5-flash-lite'> =
        routerMode === 'fast-faq'
          ? ['gemini-3.5-flash-lite', 'gemini-4-hydrogen']
          : ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];

      const activeCandidates = preferredOrder.filter((m) => !isModelCoolingDown(m));
      const modelsToTry =
        activeCandidates.length > 0 ? activeCandidates : ['gemini-3.5-flash-lite' as const];

      let interaction: Awaited<ReturnType<typeof ai.interactions.create>> | null = null;
      let usedModel: string = modelsToTry[0];
      let lastError: unknown = null;

      for (const candidateModel of modelsToTry) {
        try {
          interaction = await withTimeout(
            ai.interactions.create({
              model: candidateModel,
              input: inputContent,
              system_instruction: buildSystemInstruction(personaId, routerMode),
              generation_config: { thinking_level: thinkingLevel },
              store: false,
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: SUPPORT_RESPONSE_SCHEMA,
              },
            }),
            11000,
            candidateModel
          );
          usedModel = candidateModel;
          break;
        } catch (modelErr: unknown) {
          lastError = modelErr;
          const errStatus = (modelErr as { status?: number })?.status;
          if (errStatus === 429) {
            markModelCooldown(candidateModel, 15 * 60 * 1000);
            continue;
          }
          if (errStatus === 503 || errStatus === 504 || errStatus === 408) {
            continue;
          }
          throw modelErr;
        }
      }

      if (!interaction) {
        throw lastError || new Error('All configured Gemini models hit rate limits.');
      }

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({
          error: 'The AI model returned an empty response. Please try again.',
        });
        return;
      }

      const structured = parseJsonResponse(rawOutput);
      res.json({
        ...structured,
        modelRoute:
          usedModel === 'gemini-3.5-flash-lite'
            ? `${structured.modelRoute} (Flash Lite)`
            : structured.modelRoute,
        engineSource: 'live-gemini',
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      const msg =
        errorObj?.message ||
        'Upstream Gemini API request failed. Please check Settings > Secrets.';
      console.error('[api/support-chat] error:', status, msg);
      res.status(status).json({ error: msg });
    }
  });

  app.post('/api/outreach-draft', async (req, res) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const role = typeof body.role === 'string' ? body.role.trim() : '';
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    const region = body.region === 'Scotland' ? 'Scotland' : 'NYC';
    const personaType =
      body.personaType === 'agency-lead' || body.personaType === 'local-peer'
        ? body.personaType
        : 'startup-founder';
    const hook = typeof body.hook === 'string' ? body.hook.trim() : '';
    const seenDraft = typeof body.seenDraft === 'string' ? body.seenDraft.trim() : '';

    if (!name && !hook && !seenDraft) {
      res.status(400).json({ error: 'Provide contact context or a draft message to polish.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        error: 'Gemini key is not set; using zero-token local template.',
      });
      return;
    }

    try {
      const compactPrompt = [
        `Target: ${name || 'Contact'} | ${role || 'Specialist'} @ ${company || region}`,
        `Region: ${region} | Persona: ${personaType}`,
        hook ? `Hook: ${hook.slice(0, 180)}` : '',
        seenDraft ? `Previous Seen DM to improve: ${seenDraft.slice(0, 260)}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const candidates: Array<'gemini-3.5-flash-lite' | 'gemini-4-hydrogen'> = [
        'gemini-3.5-flash-lite',
        'gemini-4-hydrogen',
      ].filter((m): m is 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen' => !isModelCoolingDown(m));
      const modelsToTry =
        candidates.length > 0 ? candidates : (['gemini-3.5-flash-lite'] as const);

      let interaction: Awaited<ReturnType<typeof ai.interactions.create>> | null = null;
      let lastErr: unknown = null;

      for (const candidateModel of modelsToTry) {
        try {
          interaction = await withTimeout(
            ai.interactions.create({
              model: candidateModel,
              input: compactPrompt,
              system_instruction:
                'Rewrite LinkedIn outreach for Muhammad Jasim Ali (Data & AI Automation Specialist: Power BI, Python, LLM APIs). Rules: zero "Hi sir/dear", no job begging, openerDm under 58 words with 1 easy industry question and zero visa/relocation ask; pathwayDm asks NYC/Scotland market entry advice warmly after reply; connectionNote <= 285 chars.',
              generation_config: { thinking_level: 'low' },
              store: false,
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: OUTREACH_DRAFT_SCHEMA,
              },
            }),
            10000,
            candidateModel
          );
          break;
        } catch (err: unknown) {
          lastErr = err;
          const status = (err as { status?: number })?.status;
          if (status === 429) {
            markModelCooldown(candidateModel, 15 * 60 * 1000);
            continue;
          }
          if (status === 503 || status === 504 || status === 408) {
            continue;
          }
          throw err;
        }
      }

      if (!interaction?.output_text) {
        throw lastErr || new Error('Compact Gemini polish unavailable; kept zero-token draft.');
      }

      const cleaned = interaction.output_text
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      const rawNote = String(parsed.connectionNote || '').replace(/\s+/g, ' ').trim();
      const connectionNote =
        rawNote.length <= 300 ? rawNote : `${rawNote.slice(0, 297).trimEnd()}...`;

      res.json({
        connectionNote,
        openerDm: String(parsed.openerDm || ''),
        nudgeDm: String(parsed.nudgeDm || ''),
        pathwayDm: String(parsed.pathwayDm || ''),
        rationale: String(parsed.rationale || 'Polished for concise peer-level reply flow.'),
        source: 'compact-gemini',
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      res.status(status).json({
        error: errorObj?.message || 'Compact Gemini polish unavailable.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const rootDir = process.cwd();

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(rootDir, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
