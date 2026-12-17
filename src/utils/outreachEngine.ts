import {
  OutreachPersonaType,
  OutreachProspect,
  OutreachRegion,
  OutreachSequenceDraft,
  OutreachStage,
  SeenAuditIssue,
  SeenMessageAudit,
} from '../types/outreach';

export const LINKEDIN_CONNECT_NOTE_MAX_CHARS = 300;
export const OUTREACH_STORAGE_KEY = 'jasim_private_outreach_pipeline_v1';

export interface SequenceInput {
  name: string;
  role: string;
  company: string;
  region: OutreachRegion;
  personaType: OutreachPersonaType;
  hook: string;
}

function getFirstName(fullName: string): string {
  const cleaned = fullName.trim().split(/\s+/)[0];
  return cleaned || 'there';
}

function sanitizeHook(hook: string, region: OutreachRegion, company: string): string {
  const trimmed = hook.trim().replace(/[.?!]+$/, '');
  if (trimmed.length >= 6) {
    const lower = trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
    if (/^(built|created|launched|shipped|posted|shared|wrote|automated|led|scaled|moved)\b/i.test(lower)) {
      return `how you ${lower}`;
    }
    return lower;
  }
  const cityLabel = region === 'NYC' ? 'New York' : 'Scotland';
  return company.trim()
    ? `what your team at ${company.trim()} is building in ${cityLabel}`
    : `your Data & AI work in ${cityLabel}`;
}

export function clampConnectionNote(text: string, max = LINKEDIN_CONNECT_NOTE_MAX_CHARS): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= max) return normalized;
  return `${normalized.slice(0, max - 3).trimEnd()}...`;
}

export function generateOutreachSequence(input: SequenceInput): OutreachSequenceDraft {
  const firstName = getFirstName(input.name);
  const company = input.company.trim() || (input.region === 'NYC' ? 'your NYC team' : 'your team in Scotland');
  const cleanHook = sanitizeHook(input.hook, input.region, input.company);
  const city = input.region === 'NYC' ? 'NYC' : 'Scotland';

  const rawConnectionNote =
    input.personaType === 'local-peer'
      ? `Hi ${firstName} — fellow Data & AI automation specialist here. Really appreciated ${cleanHook}. Would love to connect and follow your journey in ${city}.`
      : `Hi ${firstName} — I build Power BI & AI reporting automations. Noticed ${cleanHook} at ${company} and would love to connect.`;

  const connectionNote = clampConnectionNote(rawConnectionNote, 290);

  let openerDm = '';
  if (input.personaType === 'agency-lead') {
    openerDm = `Thanks for connecting, ${firstName}. Saw ${cleanHook} at ${company}. Quick curiosity from another BI & AI automation builder: for lean ${city} client accounts, what still takes teams the most manual reporting time—data cleanup or executive Power BI/KPI assembly?`;
  } else if (input.personaType === 'startup-founder') {
    openerDm = `Appreciate the connect, ${firstName}. What you are shipping at ${company} caught my eye, especially ${cleanHook}. As someone building LLM support bots and automated reporting pipelines, I'm curious—what's one manual workflow your team still wishes was automated this quarter?`;
  } else {
    openerDm = `Thanks for connecting, ${firstName}! I work in Data & AI workflow automation and noticed ${cleanHook}. Quick question from your perspective in ${city}: which skill is getting the strongest traction there right now—core SQL/Power BI or applied LLM automation?`;
  }

  const nudgeDm = `Hey ${firstName}, totally know ${city} weeks get packed—no rush at all. Just bubbling this up once in case it slipped down your inbox. Even a 1-line take on that ${input.personaType === 'local-peer' ? 'skill trend' : 'reporting bottleneck'} would be super helpful.`;

  const pathwayDm =
    input.region === 'NYC'
      ? `Thank you for sharing that, ${firstName}—genuinely helpful context. One quick follow-up since you know the NYC market firsthand: for an international Data & AI Automation Specialist with live Power BI & LLM systems, what is the most realistic pathway you've seen people break into NYC teams (remote agency contracts first, global company transfer, or specific hubs)?`
      : `Really appreciate that insight, ${firstName}—thank you! Since you're on the ground in Scotland, could I ask for one honest bit of guidance: for a Data & AI Automation Specialist looking to build a path to Edinburgh or Glasgow, what route actually works best from outside the UK—remote agency proof first or targeting specific Skilled Worker-friendly startups?`;

  return {
    connectionNote,
    openerDm,
    nudgeDm,
    pathwayDm,
    rationale:
      input.region === 'NYC'
        ? 'Built for NYC speed: under 55 words, leads with a specific business observation, and waits until Stage 3 to ask about NYC entry pathways.'
        : 'Built for Scotland warmth: conversational craft curiosity first, zero upfront visa pressure, and asks honest local pathway guidance only after a reply.',
    source: 'zero-token-template',
    estimatedTokensSaved: 650,
  };
}

export function auditSeenMessage(rawText: string): SeenMessageAudit {
  const text = rawText.trim();
  const words = text ? text.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const charCount = text.length;
  const normalized = text.toLowerCase();
  const issues: SeenAuditIssue[] = [];

  if (!text) {
    return {
      wordCount: 0,
      charCount: 0,
      replyLikelihood: 'Needs Polish',
      issues: [
        {
          id: 'empty',
          severity: 'medium',
          title: 'Paste a DM you sent before',
          explanation: 'Drop one of your recent Sent/Seen LinkedIn messages to check why it stalled.',
        },
      ],
      quickFixSummary: 'Paste your previous LinkedIn DM to run an instant reply audit.',
    };
  }

  if (/\b(visa|sponsor|sponsorship|relocate|relocation|come there|move to|immigration|work permit|ana ka tarika)\b/i.test(normalized)) {
    issues.push({
      id: 'premature-relocation',
      severity: 'high',
      title: 'Asks about moving / visa too early',
      explanation:
        'Strangers rarely reply when Message 1 asks how to relocate or get hired abroad—it feels like high-effort career counseling before rapport exists.',
    });
  }

  if (/\b(hi sir|hello sir|dear sir|respected|kindly|please help me|need a job|looking for job|hire me)\b/i.test(normalized)) {
    issues.push({
      id: 'generic-hierarchy',
      severity: 'high',
      title: 'Overly formal or generic "job plea" phrasing',
      explanation:
        'In NYC and Scotland startup/agency culture, "Hi sir" or "please help" triggers instant ignore. Speak as a peer specialist.',
    });
  }

  if (wordCount > 80) {
    issues.push({
      id: 'too-long',
      severity: 'high',
      title: `Too long for cold mobile reading (${wordCount} words)`,
      explanation:
        'LinkedIn DMs above 75–80 words look like a pitch wall on phone screens. Keep Opener DMs between 35 and 60 words.',
    });
  }

  if (!text.includes('?')) {
    issues.push({
      id: 'no-question',
      severity: 'medium',
      title: 'No easy, specific question at the end',
      explanation:
        'Messages ending with statements ("Let me know if we can chat") get left on Seen. End with a 10-second answerable question.',
    });
  }

  if (/(resume|cv|attached|link|portfolio\.io)/i.test(normalized) && wordCount > 35) {
    issues.push({
      id: 'unsolicited-link',
      severity: 'medium',
      title: 'Dropping links before permission',
      explanation:
        'Wait until they respond or ask what you build before sending portfolio links unless it directly illustrates a point they posted about.',
    });
  }

  const highCount = issues.filter((i) => i.severity === 'high').length;
  const replyLikelihood =
    highCount > 0 || issues.length >= 3
      ? 'High Risk of Seen-No-Reply'
      : issues.length > 0
      ? 'Needs Polish'
      : 'Strong';

  const quickFixSummary =
    replyLikelihood === 'Strong'
      ? 'Short, peer-level, and ends with an easy question—strong odds of getting a human reply.'
      : 'Cut to under 55 words, replace the relocation/job ask with 1 sharp industry question, and ask about pathways only after they reply.';

  return {
    wordCount,
    charCount,
    replyLikelihood,
    issues,
    quickFixSummary,
  };
}

export function filterOutreachProspects(
  prospects: OutreachProspect[],
  filters: {
    search: string;
    region: 'ALL' | OutreachRegion;
    stage: 'ALL' | OutreachStage;
  }
): OutreachProspect[] {
  const q = filters.search.trim().toLowerCase();
  return prospects.filter((item) => {
    if (filters.region !== 'ALL' && item.region !== filters.region) return false;
    if (filters.stage !== 'ALL' && item.stage !== filters.stage) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.role.toLowerCase().includes(q) ||
      item.hook.toLowerCase().includes(q)
    );
  });
}

export function computePipelineMetrics(
  prospects: OutreachProspect[],
  todayIso: string
): {
  total: number;
  nycCount: number;
  scotlandCount: number;
  seenCount: number;
  repliedOrAdviceCount: number;
  followUpsDueCount: number;
} {
  return {
    total: prospects.length,
    nycCount: prospects.filter((p) => p.region === 'NYC').length,
    scotlandCount: prospects.filter((p) => p.region === 'Scotland').length,
    seenCount: prospects.filter((p) => p.stage === 'seen-no-reply').length,
    repliedOrAdviceCount: prospects.filter(
      (p) => p.stage === 'replied' || p.stage === 'advice-received'
    ).length,
    followUpsDueCount: prospects.filter(
      (p) =>
        p.stage !== 'advice-received' &&
        Boolean(p.nextFollowUpDate) &&
        p.nextFollowUpDate <= todayIso
    ).length,
  };
}

export function addDaysIso(baseIso: string, days: number): string {
  const parsed = Date.parse(`${baseIso}T00:00:00Z`);
  const baseMs = Number.isNaN(parsed) ? Date.now() : parsed;
  const next = new Date(baseMs + days * 24 * 60 * 60 * 1000);
  return next.toISOString().slice(0, 10);
}

export function advanceProspectAfterSend(
  prospect: OutreachProspect,
  sentStage: 'connection' | 'opener' | 'nudge' | 'pathway',
  todayIso: string
): OutreachProspect {
  let nextStage: OutreachStage = prospect.stage;
  let followUpDays = 4;

  if (sentStage === 'connection') {
    nextStage = prospect.stage === 'drafting' ? 'connected' : prospect.stage;
    followUpDays = 2;
  } else if (sentStage === 'opener') {
    nextStage = 'seen-no-reply';
    followUpDays = 4;
  } else if (sentStage === 'nudge') {
    nextStage = 'seen-no-reply';
    followUpDays = 7;
  } else if (sentStage === 'pathway') {
    nextStage =
      prospect.stage === 'advice-received' ? 'advice-received' : 'replied';
    followUpDays = 5;
  }

  return {
    ...prospect,
    stage: nextStage,
    lastContactedAt: todayIso,
    nextFollowUpDate: addDaysIso(todayIso, followUpDays),
  };
}

export function parseOutreachBackupJson(rawJson: string): OutreachProspect[] {
  const parsed = JSON.parse(rawJson);
  if (!Array.isArray(parsed)) {
    throw new Error('Backup JSON must contain an array of outreach contacts.');
  }
  const validStages = new Set<OutreachStage>([
    'drafting',
    'connected',
    'seen-no-reply',
    'replied',
    'advice-received',
  ]);
  const validPersonas = new Set<OutreachPersonaType>([
    'startup-founder',
    'agency-lead',
    'local-peer',
  ]);

  return parsed
    .filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object')
    .map((row, index) => {
      const region: OutreachRegion = row.region === 'Scotland' ? 'Scotland' : 'NYC';
      const personaType: OutreachPersonaType = validPersonas.has(
        row.personaType as OutreachPersonaType
      )
        ? (row.personaType as OutreachPersonaType)
        : 'startup-founder';
      const stage: OutreachStage = validStages.has(row.stage as OutreachStage)
        ? (row.stage as OutreachStage)
        : 'drafting';

      return {
        id: typeof row.id === 'string' && row.id.trim() ? row.id.trim() : `imported-${index}`,
        name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : 'Unnamed Contact',
        role: typeof row.role === 'string' ? row.role : '',
        company: typeof row.company === 'string' ? row.company : '',
        region,
        personaType,
        hook: typeof row.hook === 'string' ? row.hook : '',
        linkedinUrl: typeof row.linkedinUrl === 'string' ? row.linkedinUrl : '',
        stage,
        lastContactedAt: typeof row.lastContactedAt === 'string' ? row.lastContactedAt : '',
        nextFollowUpDate: typeof row.nextFollowUpDate === 'string' ? row.nextFollowUpDate : '',
        notes: typeof row.notes === 'string' ? row.notes : '',
        isSample: Boolean(row.isSample),
      };
    });
}
