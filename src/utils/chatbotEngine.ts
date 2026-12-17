import {
  CHATBOT_PERSONAS,
  ChatbotPersona,
  ChatbotPersonaId,
  ChatbotRouterMode,
} from '../data/chatbotPersonas';

export interface ChatAttachment {
  name: string;
  mimeType: string;
  base64Data: string;
  previewUrl: string;
}

export interface SupportChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  attachment?: ChatAttachment;
  meta?: {
    intent: string;
    modelRoute: string;
    resolutionStatus: string;
    escalateToHuman: boolean;
    ticketPriority: 'P1' | 'P2' | 'P3';
    engineSource: 'live-gemini' | 'static-kb';
  };
  suggestedFollowUps?: string[];
}

export interface StructuredSupportPayload {
  reply: string;
  intent: string;
  modelRoute: string;
  resolutionStatus: string;
  escalateToHuman: boolean;
  ticketPriority: 'P1' | 'P2' | 'P3';
  ticketSummary: string;
  suggestedFollowUps: string[];
}

export interface EscalationTicket {
  ticketId: string;
  queue: string;
  personaName: string;
  priority: 'P1' | 'P2' | 'P3';
  intent: string;
  status: 'Escalated to Human Agent' | 'Draft Ready';
  customerSummary: string;
  messageCount: number;
  createdAt: string;
}

export const ROUTER_MODE_META: Record<
  ChatbotRouterMode,
  {
    label: string;
    badge: string;
    thinkingLabel: string;
    description: string;
  }
> = {
  'fast-faq': {
    label: 'Fast FAQ & Triage',
    badge: 'Gemini 4 Hydrogen · Low Latency',
    thinkingLabel: 'low',
    description: 'Rapid resolution for common product, order, and hiring inquiries.',
  },
  'deep-reasoning': {
    label: 'Deep Technical & Policy',
    badge: 'Gemini 4 Hydrogen · High Reasoning',
    thinkingLabel: 'high',
    description: 'Deep policy synthesis, integration specs, and multi-factor diagnostics.',
  },
  'escalation-router': {
    label: 'Strict Escalation Router',
    badge: 'Structured JSON · SLA Triage',
    thinkingLabel: 'medium',
    description: 'Prioritizes anomaly detection, billing/safety checks, and human handoff.',
  },
};

export function classifySupportIntent(
  message: string,
  hasAttachment = false
): {
  intent: string;
  escalateToHuman: boolean;
  priority: 'P1' | 'P2' | 'P3';
} {
  const normalized = message.toLowerCase();

  if (
    /\b(chest|bleeding|dizzy|dizziness|double charge|charged twice|fraud|lawyer|urgent|emergency|connect.*human|speak.*agent|escalate)\b/.test(
      normalized
    )
  ) {
    return {
      intent: 'Urgent Human Escalation',
      escalateToHuman: true,
      priority: 'P1',
    };
  }

  if (hasAttachment) {
    return {
      intent: 'Multimodal Visual Inspection',
      escalateToHuman: /\b(refund|damaged|broken|wrong)\b/.test(normalized),
      priority: 'P2',
    };
  }

  if (/\b(hire|interview|quote|call|book|rate|salary|available)\b/.test(normalized)) {
    return {
      intent: 'Recruiter & Client Inquiry',
      escalateToHuman: true,
      priority: 'P2',
    };
  }

  if (/\b(api|openai|claude|gemini|opencode|antigravity|chatbot|python|power bi|dax|sql)\b/.test(normalized)) {
    return {
      intent: 'Technical Architecture & Stack',
      escalateToHuman: false,
      priority: 'P3',
    };
  }

  if (/\b(order|track|refund|return|damaged|shipping|delivery)\b/.test(normalized)) {
    return {
      intent: 'Order & Return Support',
      escalateToHuman: /\bdamaged\b/.test(normalized),
      priority: /\bdamaged\b/.test(normalized) ? 'P2' : 'P3',
    };
  }

  if (/\b(appointment|slot|insurance|er|wait|clinic|doctor)\b/.test(normalized)) {
    return {
      intent: 'Patient Operations Inquiry',
      escalateToHuman: false,
      priority: 'P3',
    };
  }

  return {
    intent: 'General Customer Support',
    escalateToHuman: false,
    priority: 'P3',
  };
}

export function buildDeterministicSupportReply(
  personaId: ChatbotPersonaId,
  routerMode: ChatbotRouterMode,
  userMessage: string,
  hasAttachment = false
): StructuredSupportPayload {
  const persona: ChatbotPersona = CHATBOT_PERSONAS[personaId];
  const lower = userMessage.toLowerCase();

  let bestArticle = null as ChatbotPersona['knowledgeBase'][number] | null;
  let bestScore = 0;

  for (const article of persona.knowledgeBase) {
    let score = 0;
    for (const kw of article.keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestArticle = article;
    }
  }

  const classified = classifySupportIntent(userMessage, hasAttachment);
  const escalateToHuman =
    routerMode === 'escalation-router'
      ? Boolean(bestArticle?.escalateByDefault || classified.escalateToHuman)
      : Boolean(bestArticle?.escalateByDefault || classified.priority === 'P1');

  const priority =
    bestArticle?.priority || classified.priority || 'P3';

  const modelLabel =
    routerMode === 'deep-reasoning'
      ? 'Knowledge Base · Deep Policy Mode'
      : routerMode === 'escalation-router'
      ? 'Knowledge Base · SLA Triage Router'
      : 'Knowledge Base · Fast FAQ Mode';

  if (hasAttachment && !bestArticle) {
    return {
      reply: `I received your uploaded screenshot/image under ${persona.name}. On this static preview host, I’ve logged your attachment for visual claim review and structured a P2 handoff summary so a human specialist can verify it immediately.`,
      intent: 'Multimodal Visual Inspection',
      modelRoute: modelLabel,
      resolutionStatus: 'Attached to Human Review',
      escalateToHuman: true,
      ticketPriority: 'P2',
      ticketSummary: `Customer attached an image alongside query: "${userMessage.slice(0, 120)}"`,
      suggestedFollowUps: persona.samplePrompts.slice(0, 2),
    };
  }

  if (bestArticle && bestScore > 0) {
    const attachmentPrefix = hasAttachment
      ? 'Image attachment logged with your request. '
      : '';
    return {
      reply: `${attachmentPrefix}${bestArticle.answer}`,
      intent: bestArticle.intent,
      modelRoute: modelLabel,
      resolutionStatus: escalateToHuman
        ? 'Escalated to Human Agent'
        : 'Resolved Automatically',
      escalateToHuman,
      ticketPriority: priority,
      ticketSummary: `${bestArticle.title} inquiry (${priority}): "${userMessage.slice(0, 120)}"`,
      suggestedFollowUps: persona.samplePrompts
        .filter((p) => p.toLowerCase() !== lower)
        .slice(0, 2),
    };
  }

  return {
    reply: `${persona.greeting} Try one of the quick questions or tell me specifically what you need—or click "Escalate to Human" anytime to generate a structured support ticket.`,
    intent: classified.intent,
    modelRoute: modelLabel,
    resolutionStatus: escalateToHuman
      ? 'Escalated to Human Agent'
      : 'Needs Clarification',
    escalateToHuman,
    ticketPriority: priority,
    ticketSummary: `General inquiry in ${persona.name}: "${userMessage.slice(0, 120)}"`,
    suggestedFollowUps: persona.samplePrompts.slice(0, 2),
  };
}

export function parseSupportApiPayload(
  rawText: string,
  fallbackIntent = 'Customer Support'
): StructuredSupportPayload {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<StructuredSupportPayload>;
    const priority =
      parsed.ticketPriority === 'P1' ||
      parsed.ticketPriority === 'P2' ||
      parsed.ticketPriority === 'P3'
        ? parsed.ticketPriority
        : 'P3';

    return {
      reply:
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : cleaned || 'I could not generate a reply for that prompt.',
      intent:
        typeof parsed.intent === 'string' && parsed.intent.trim()
          ? parsed.intent.trim()
          : fallbackIntent,
      modelRoute:
        typeof parsed.modelRoute === 'string' && parsed.modelRoute.trim()
          ? parsed.modelRoute.trim()
          : 'Gemini 4 Hydrogen · Interactions API',
      resolutionStatus:
        typeof parsed.resolutionStatus === 'string' &&
        parsed.resolutionStatus.trim()
          ? parsed.resolutionStatus.trim()
          : 'Resolved Automatically',
      escalateToHuman: Boolean(parsed.escalateToHuman),
      ticketPriority: priority,
      ticketSummary:
        typeof parsed.ticketSummary === 'string' && parsed.ticketSummary.trim()
          ? parsed.ticketSummary.trim()
          : 'Customer support conversation summary.',
      suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
        ? parsed.suggestedFollowUps
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .slice(0, 3)
        : [],
    };
  } catch {
    return {
      reply: cleaned || 'I could not parse the structured response.',
      intent: fallbackIntent,
      modelRoute: 'Gemini 4 Hydrogen · Interactions API',
      resolutionStatus: 'Resolved Automatically',
      escalateToHuman: false,
      ticketPriority: 'P3',
      ticketSummary: cleaned.slice(0, 140) || 'Customer inquiry logged.',
      suggestedFollowUps: [],
    };
  }
}

export function createEscalationTicket(
  persona: ChatbotPersona,
  messages: SupportChatMessage[],
  latest: {
    intent: string;
    priority: 'P1' | 'P2' | 'P3';
    summary: string;
    escalated: boolean;
  }
): EscalationTicket {
  const userMessages = messages.filter((m) => m.role === 'user');
  const seed = 1000 + ((messages.length * 137 + persona.name.length * 41) % 8999);
  return {
    ticketId: `TKT-${seed}`,
    queue: persona.escalationQueue,
    personaName: persona.name,
    priority: latest.priority,
    intent: latest.intent,
    status: latest.escalated ? 'Escalated to Human Agent' : 'Draft Ready',
    customerSummary:
      latest.summary ||
      userMessages[userMessages.length - 1]?.text ||
      'Support inquiry awaiting review.',
    messageCount: messages.length,
    createdAt: new Date().toISOString(),
  };
}
