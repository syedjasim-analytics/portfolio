export type OutreachRegion = 'NYC' | 'Scotland';

export type OutreachPersonaType =
  | 'startup-founder'
  | 'agency-lead'
  | 'local-peer';

export type OutreachStage =
  | 'drafting'
  | 'connected'
  | 'seen-no-reply'
  | 'replied'
  | 'advice-received';

export interface OutreachProspect {
  id: string;
  name: string;
  role: string;
  company: string;
  region: OutreachRegion;
  personaType: OutreachPersonaType;
  hook: string;
  linkedinUrl: string;
  stage: OutreachStage;
  lastContactedAt: string;
  nextFollowUpDate: string;
  notes: string;
  isSample?: boolean;
}

export interface OutreachSequenceDraft {
  connectionNote: string;
  openerDm: string;
  nudgeDm: string;
  pathwayDm: string;
  rationale: string;
  source: 'zero-token-template' | 'compact-gemini';
  estimatedTokensSaved: number;
}

export interface SeenAuditIssue {
  id: string;
  severity: 'high' | 'medium';
  title: string;
  explanation: string;
}

export interface SeenMessageAudit {
  wordCount: number;
  charCount: number;
  replyLikelihood: 'Strong' | 'Needs Polish' | 'High Risk of Seen-No-Reply';
  issues: SeenAuditIssue[];
  quickFixSummary: string;
}
