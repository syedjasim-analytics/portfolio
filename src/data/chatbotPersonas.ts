export type ChatbotPersonaId = 'jasim-desk' | 'novacart' | 'medicare';

export type ChatbotRouterMode = 'fast-faq' | 'deep-reasoning' | 'escalation-router';

export interface KnowledgeArticle {
  id: string;
  title: string;
  keywords: string[];
  answer: string;
  intent: string;
  escalateByDefault?: boolean;
  priority?: 'P1' | 'P2' | 'P3';
}

export interface ChatbotPersona {
  id: ChatbotPersonaId;
  name: string;
  companyTag: string;
  assistantName: string;
  greeting: string;
  policySummary: string[];
  samplePrompts: string[];
  knowledgeBase: KnowledgeArticle[];
  escalationQueue: string;
}

export const CHATBOT_PERSONAS: Record<ChatbotPersonaId, ChatbotPersona> = {
  'jasim-desk': {
    id: 'jasim-desk',
    name: 'Jasim AI Hiring Desk',
    companyTag: 'Portfolio · Services & Hiring',
    assistantName: 'Jasim Support & Hiring Assistant',
    greeting:
      'Hello! Ask me about Muhammad Jasim Ali’s multi-model LLM integrations (OpenAI, Claude, Gemini), custom website chatbots, OpenCode/Antigravity workflows, Power BI dashboards, or availability.',
    policySummary: [
      'Direct API integration: OpenAI, Anthropic Claude, Google Gemini, Groq, Ollama.',
      'Automation stack: Python scripts, OpenCode, Antigravity, social DM/comment pipelines, daily KPI reports.',
      'BI stack: Power BI (DAX, RLS, Star Schema), SQL, Tableau, Looker Studio, Advanced Excel.',
      'Availability: Open to Full-Time, Remote & Contract engagements from Karachi, PK.',
    ],
    samplePrompts: [
      'Which LLM APIs & automation tools does Jasim build with?',
      'Can he build a custom support chatbot for my website?',
      'What business impact has he delivered in Power BI?',
      'I want to book a hiring call / custom project quote',
    ],
    escalationQueue: 'Direct Hiring & Client Inquiry (syedjasim101@gmail.com)',
    knowledgeBase: [
      {
        id: 'llm-apis',
        title: 'Multi-Model LLM & API Integration',
        keywords: ['llm', 'api', 'openai', 'claude', 'gemini', 'groq', 'ollama', 'model', 'ai'],
        intent: 'Technical Capabilities',
        answer:
          'Jasim builds direct production integrations across OpenAI, Anthropic Claude, Google Gemini, Groq, and local Ollama models—including structured JSON routing, prompt engineering, multimodal input (images/docs), and conversation memory without fragile no-code lock-in.',
        priority: 'P3',
      },
      {
        id: 'website-chatbot',
        title: 'Custom Website Support Chatbots',
        keywords: ['chatbot', 'widget', 'website', 'support', 'customer', 'faq', 'bot'],
        intent: 'Chatbot Architecture',
        answer:
          'Jasim engineers custom website customer support chatbots featuring fast FAQ triage, deep reasoning fallback, image/receipt attachment support, and automated human escalation tickets into CRM/email/webhooks.',
        priority: 'P3',
      },
      {
        id: 'workflows',
        title: 'OpenCode, Antigravity & Daily Automation',
        keywords: ['workflow', 'automation', 'opencode', 'antigravity', 'social', 'reply', 'daily', 'report', 'python', 'script'],
        intent: 'Workflow Automation',
        answer:
          'Using OpenCode, Antigravity, Claude, and custom Python scripts, Jasim automates social media comment/DM reply triage and scheduled daily KPI reporting pipelines—cutting 60–70% of manual repetitive workload.',
        priority: 'P3',
      },
      {
        id: 'bi-impact',
        title: 'Power BI, DAX & R&D Reporting Impact',
        keywords: ['power bi', 'dax', 'dashboard', 'sql', 'excel', 'honda', 'hospital', 'artistic', 'milliners', 'experience'],
        intent: 'BI Track Record',
        answer:
          'Jasim has delivered 10+ Power BI solutions across retail, healthcare, automotive (Rs 188M+ revenue & 23.86% margin report), and HR/operations on 50,000+ record datasets, plus R&D program reporting at Artistic Milliners AM4.',
        priority: 'P3',
      },
      {
        id: 'hire-escalation',
        title: 'Hiring / Project Quote Handoff',
        keywords: ['hire', 'book', 'call', 'quote', 'interview', 'price', 'rate', 'salary', 'contact', 'human', 'jasim'],
        intent: 'Recruiter & Client Handoff',
        answer:
          'I have prepared a priority handoff summary for Muhammad Jasim Ali. You can reach him directly at syedjasim101@gmail.com or +92 331 2007824 (WhatsApp/Phone), and he typically replies within a few hours.',
        escalateByDefault: true,
        priority: 'P2',
      },
    ],
  },
  novacart: {
    id: 'novacart',
    name: 'NovaCart E-Commerce',
    companyTag: 'Retail · Orders & Returns',
    assistantName: 'NovaCart Support AI',
    greeting:
      'Welcome to NovaCart Support. Share your order number (e.g. #NC-8492), upload a photo of a damaged item, or ask about shipping, returns, and billing.',
    policySummary: [
      'Standard delivery: 2–4 business days; Express: next business day.',
      'Returns & exchanges: 14-day no-questions window on unused items; instant replacement for damaged deliveries with photo proof.',
      'Sample tracked orders: #NC-8492 (Delivered yesterday), #NC-7310 (In transit — out for delivery).',
      'Billing disputes, double charges, or high-value refunds (> $250) escalate immediately to Tier-2 Billing.',
    ],
    samplePrompts: [
      'Where is my order #NC-7310 right now?',
      'Order #NC-8492 arrived damaged, can I get a replacement?',
      'What is your 14-day return and refund timeline?',
      'I was double charged $149 on my card — escalate to human support!',
    ],
    escalationQueue: 'NovaCart Tier-2 Billing & Claims',
    knowledgeBase: [
      {
        id: 'order-status',
        title: 'Order Tracking (#NC-7310 / #NC-8492)',
        keywords: ['track', 'order', 'where', 'nc-7310', 'nc-8492', 'shipping', 'delivery'],
        intent: 'Order Status Inquiry',
        answer:
          'Order #NC-7310 is currently out for delivery with courier dispatch and scheduled to arrive today by 6:00 PM. Order #NC-8492 shows as delivered yesterday at 2:14 PM.',
        priority: 'P3',
      },
      {
        id: 'damaged-replacement',
        title: 'Damaged Item Replacement Policy',
        keywords: ['damaged', 'broken', 'crack', 'defect', 'photo', 'replace', 'replacement'],
        intent: 'Damaged Item Claim',
        answer:
          'We cover instant free replacements on damaged deliveries within 14 days. Attach a photo of the damaged item or packaging right here so I can attach it to your priority replacement ticket (#RMA-402).',
        priority: 'P2',
      },
      {
        id: 'return-policy',
        title: '14-Day Return & Refund SLA',
        keywords: ['return', 'refund', 'policy', 'days', 'timeline', 'exchange'],
        intent: 'Return Policy FAQ',
        answer:
          'Unused items are eligible for a full refund or exchange within 14 days of delivery. Once our courier scans the return label, refunds clear to your original payment method in 3–5 business days.',
        priority: 'P3',
      },
      {
        id: 'billing-dispute',
        title: 'Billing Dispute & Double Charge',
        keywords: ['double', 'charge', 'charged', 'billing', 'card', 'fraud', 'dispute', 'human', 'agent'],
        intent: 'Billing Dispute Escalation',
        answer:
          'Duplicate charges require verified payment gateway review. I am escalating this conversation to NovaCart Tier-2 Billing with P1 priority so a specialist reverses the duplicate hold within 2 business hours.',
        escalateByDefault: true,
        priority: 'P1',
      },
    ],
  },
  medicare: {
    id: 'medicare',
    name: 'MediCare Clinic Desk',
    companyTag: 'Healthcare · Appointments & Triage',
    assistantName: 'MediCare Patient Care Assistant',
    greeting:
      'Hello from MediCare Clinic Operations. Ask about appointment scheduling, ER wait-time estimates, insurance coverage, or request an urgent nurse callback.',
    policySummary: [
      'Clinic hours: Mon–Sat 8:00 AM – 9:00 PM; Urgent Care & ER open 24/7.',
      'Same-day slots available for General Medicine & Diagnostics; Pediatrics afternoon slots open after 2:00 PM.',
      'Urgent symptoms (chest pain, severe breathing trouble, heavy bleeding) trigger immediate P1 Nurse Escalation.',
      'Accepted plans: Jubilee Health, EFU Life, Allianz, and major corporate panels.',
    ],
    samplePrompts: [
      'Are there any same-day General Medicine slots today?',
      'Which health insurance panels do you accept?',
      'What is the current ER check-in process and wait SLA?',
      'Patient has severe chest tightness and dizziness — escalate now!',
    ],
    escalationQueue: 'MediCare On-Duty Triage Nurse Desk',
    knowledgeBase: [
      {
        id: 'appointments',
        title: 'Same-Day Appointment Slots',
        keywords: ['appointment', 'slot', 'book', 'doctor', 'same-day', 'schedule', 'timing', 'hours'],
        intent: 'Appointment Scheduling',
        answer:
          'Clinic consultations run Mon–Sat, 8:00 AM – 9:00 PM. Same-day General Medicine slots are open today at 3:30 PM and 5:15 PM, and Pediatrics consultations open after 2:00 PM.',
        priority: 'P3',
      },
      {
        id: 'insurance',
        title: 'Accepted Insurance Panels',
        keywords: ['insurance', 'panel', 'jubilee', 'efu', 'allianz', 'claim', 'coverage'],
        intent: 'Insurance & Coverage FAQ',
        answer:
          'MediCare Clinic accepts Jubilee Health, EFU Life, Allianz, and direct corporate employer panels. Please bring your panel card or policy ID at check-in for cashless verification.',
        priority: 'P3',
      },
      {
        id: 'er-wait',
        title: 'ER Triage & Wait-Time SLA',
        keywords: ['er', 'emergency', 'wait', 'triage', 'process', 'sla'],
        intent: 'ER Operations FAQ',
        answer:
          'Our Emergency Room operates 24/7 with nurse triage within 5 minutes of arrival. Priority Level-1 cases bypass registration queues immediately; non-urgent fast-track visits average 18–25 minutes.',
        priority: 'P2',
      },
      {
        id: 'urgent-nurse',
        title: 'Urgent Symptom Clinical Escalation',
        keywords: ['chest', 'breath', 'bleeding', 'dizzy', 'dizziness', 'severe', 'pain', 'urgent', 'nurse', 'human'],
        intent: 'Urgent Clinical Escalation',
        answer:
          'Because urgent medical symptoms were mentioned, I am immediately flagging this session with P1 priority for our On-Duty Triage Nurse Desk. Please call emergency services or visit the nearest ER immediately if symptoms worsen.',
        escalateByDefault: true,
        priority: 'P1',
      },
    ],
  },
};
