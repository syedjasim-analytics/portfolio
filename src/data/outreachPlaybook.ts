import { OutreachProspect, OutreachRegion, OutreachStage } from '../types/outreach';

export const STAGE_LABELS: Record<OutreachStage, string> = {
  drafting: 'Drafting',
  connected: 'Connected · Ready to DM',
  'seen-no-reply': 'Seen · No Reply',
  replied: 'Replied',
  'advice-received': 'Guide / Advice Received',
};

export interface RegionPlaybook {
  region: OutreachRegion;
  title: string;
  toneSummary: string;
  idealTargets: string[];
  avoidMistakes: string[];
  bestSendWindow: string;
  booleanSearchStrings: Array<{
    label: string;
    query: string;
    whyItWorks: string;
  }>;
}

export const REGION_PLAYBOOKS: Record<OutreachRegion, RegionPlaybook> = {
  NYC: {
    region: 'NYC',
    title: 'New York City · Agencies & Seed Startups',
    toneSummary:
      'Ultra-concise, direct, and under 55 words. New York operators scan DMs between meetings—if they cannot grasp your context in 4 seconds, it stays on Seen.',
    idealTargets: [
      'Analytics / Marketing Agencies (10–60 employees)',
      'Seed to Series A SaaS & E-Commerce Teams',
      'Operations / RevOps Leads drowning in manual reporting',
    ],
    avoidMistakes: [
      'Opening with "Hi sir/dear" or "I am looking for a job/visa in NYC"',
      'Sending a 3-paragraph life story before they reply once',
      'Dropping your CV PDF uninvited in Message 1',
    ],
    bestSendWindow: 'Tue–Thu · 8:30–10:30 AM EST (6:30–8:30 PM PKT)',
    booleanSearchStrings: [
      {
        label: 'NYC Analytics & Performance Agencies',
        query: '("Founder" OR "Head of Data" OR "Operations") AND ("Agency" OR "Analytics") AND "New York"',
        whyItWorks: 'Targets decision-makers at lean agencies who appreciate automation & Power BI value.',
      },
      {
        label: 'NYC Small Tech Startups + AI Peers',
        query: '("Data Analyst" OR "Automation" OR "RevOps") AND ("Startup" OR "SaaS") AND "New York City"',
        whyItWorks: 'Finds peers actually working in NYC who know realistic entry & relocation hurdles.',
      },
    ],
  },
  Scotland: {
    region: 'Scotland',
    title: 'Scotland (Edinburgh & Glasgow) · FinTech & Startups',
    toneSummary:
      'Warm, thoughtful, and community-minded. Edinburgh and Glasgow tech teams respond well when you reference a specific Scottish hub, local dataset, or craft detail.',
    idealTargets: [
      'Edinburgh FinTech, ClimateTech & Data Startups',
      'Glasgow Digital & BI Consultancies',
      'South Asian / International Data Specialists working in Scotland',
    ],
    avoidMistakes: [
      'Treating Scotland identically to London or generic US outreach',
      'Asking "Can your company sponsor Skilled Worker Visa?" in the first DM',
      'Messaging without mentioning why Edinburgh/Glasgow specifically caught your eye',
    ],
    bestSendWindow: 'Tue–Thu · 9:00–11:30 AM GMT (2:00–4:30 PM PKT)',
    booleanSearchStrings: [
      {
        label: 'Edinburgh & Glasgow Startups',
        query: '("Data" OR "AI" OR "BI" OR "Operations") AND ("Edinburgh" OR "Glasgow")',
        whyItWorks: 'Surfaces accessible practitioners and founders in Scotland’s main tech corridors.',
      },
      {
        label: 'UK Skilled / International Data Peers in Scotland',
        query: '("Data Analyst" OR "BI Developer") AND ("Edinburgh" OR "Glasgow") AND ("Karachi" OR "Lahore" OR "NUST" OR "FAST")',
        whyItWorks: 'Finds expats already in Scotland who walked the exact relocation path you want to learn from.',
      },
    ],
  },
};

export const DAILY_LOW_TOKEN_CADENCE = [
  {
    step: '01',
    title: 'Send 8–10 Personalized Connection Notes (0 AI Tokens)',
    detail:
      'Use the zero-token template under 280 chars referencing one concrete detail from their profile or post. Never pitch or ask for relocation help inside the invite note.',
  },
  {
    step: '02',
    title: 'Send 5 Warm Advice DMs to New Connections',
    detail:
      'Once accepted, ask one narrow craft or market question (under 55 words) that takes 20 seconds to answer from memory.',
  },
  {
    step: '03',
    title: 'Follow Up on Day-4 "Seen" Threads',
    detail:
      'Filter this tracker to "Seen · No Reply" and send a zero-pressure 2-line nudge—never complain about no reply.',
  },
  {
    step: '04',
    title: 'Ask Relocation / Pathway Questions Only in Stage 3',
    detail:
      'Once someone answers your first question warmly, thank them and ask how international specialists typically break into their city (NYC or Scotland).',
  },
];

export function buildSampleProspects(): OutreachProspect[] {
  return [
    {
      id: 'sample-nyc-agency',
      name: 'Rachel Morales',
      role: 'Director of Analytics',
      company: 'Harborline Growth Agency',
      region: 'NYC',
      personaType: 'agency-lead',
      hook: 'Your post on cutting manual client reporting hours across e-commerce accounts',
      linkedinUrl: 'https://www.linkedin.com/search/results/people/',
      stage: 'seen-no-reply',
      lastContactedAt: '2026-12-12',
      nextFollowUpDate: '2026-12-16',
      notes: 'Sample target: left initial DM on Seen—ready for a short Day-4 nudge.',
      isSample: true,
    },
    {
      id: 'sample-scotland-peer',
      name: 'Hamza Tariq',
      role: 'BI & Data Specialist',
      company: 'Clyde FinTech Labs',
      region: 'Scotland',
      personaType: 'local-peer',
      hook: 'Moving from South Asia into Edinburgh’s FinTech analytics market',
      linkedinUrl: 'https://www.linkedin.com/search/results/people/',
      stage: 'replied',
      lastContactedAt: '2026-12-14',
      nextFollowUpDate: '2026-12-17',
      notes: 'Sample target: replied warmly—ready for Stage-3 relocation pathway question.',
      isSample: true,
    },
    {
      id: 'sample-scotland-founder',
      name: 'Fiona MacLeod',
      role: 'Co-Founder',
      company: 'ForthOps Automation',
      region: 'Scotland',
      personaType: 'startup-founder',
      hook: 'Building lean AI customer support workflows for UK SMBs in Glasgow',
      linkedinUrl: 'https://www.linkedin.com/search/results/people/',
      stage: 'drafting',
      lastContactedAt: '',
      nextFollowUpDate: '2026-12-16',
      notes: 'Sample target: ready to copy 300-char connection note.',
      isSample: true,
    },
  ];
}
