export type ProjectCategory = 'all' | 'ai-automation' | 'bi-analytics';

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  stack: string;
  metric: string;
  summary: string;
  highlights: string[];
  linkLabel: string;
  linkUrl: string;
  imageUrl?: string;
  visualType?: 'aqi' | 'housing' | 'hr-coffee';
  hasLiveDemo?: boolean;
}

export interface CapabilityPillar {
  index: string;
  title: string;
  subtitle: string;
  items: string[];
}

export interface PortfolioCertification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url: string;
}

export const PORTFOLIO_PROFILE = {
  brand: 'Muhammad Jasim Ali',
  kicker: 'Karachi · Full-Time & Remote',
  rotatingRoles: [
    'Data & AI Automation Specialist',
    'LLM API & Chatbot Engineer',
    'Power BI & Workflow Developer',
  ],
  heroLead:
    'I bridge Business Intelligence and Generative AI—building multi-model LLM API integrations, custom website customer support chatbots, automated workflows, and executive Power BI dashboards.',
  portraitUrl: './assets/aistudio/jasim-ali-dslr-studio-suit_b2e27848.png',
  email: 'syedjasim101@gmail.com',
  phone: '+92 331 2007824',
  phoneHref: 'tel:+923312007824',
  linkedinUrl: 'https://www.linkedin.com/in/syed-jasim-ali/',
  githubUrl: 'https://github.com/syedjasim-analytics',
  portfolioUrl: 'https://syedjasim-analytics.github.io/portfolio/',
  sharedAppUrl:
    'https://ais-pre-kseh5c2t2duhosafx66emb-265411143855.asia-east1.run.app',
  location: 'Karachi, Pakistan',
  stats: [
    { value: '2+ Yrs', label: 'BI & AI Delivery' },
    { value: '10+', label: 'Systems Shipped' },
    { value: '60–70%', label: 'Manual Work Cut' },
    { value: '50k+', label: 'Records Modeled' },
  ],
  aboutLead:
    'Good analysis and automation only matter when teams can act on them effortlessly. Over the past 2+ years across R&D reporting at Artistic Milliners and freelance client engagements, I have combined structured data engineering with practical Generative AI.',
  aboutSecondary:
    'From direct multi-model LLM API integrations (OpenAI, Anthropic Claude, Google Gemini, Groq, Ollama) and website customer support chatbots to automated social media reply pipelines and Power BI dashboards, every solution is engineered with clean scripts, scalable models, and measurable business ROI.',
  profileFacts: [
    { label: 'Focus', value: 'Data Analytics · Generative AI · Workflow Automation' },
    { label: 'Domains', value: 'Retail · Textile R&D · Healthcare · Operations · E-Commerce' },
    { label: 'Education', value: 'DAE (Top 5% of cohort) · Matriculation (800+/1100)' },
    { label: 'Languages', value: 'English · Urdu · Hindi' },
  ],
};

export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    index: '01',
    title: 'Generative AI & LLM APIs',
    subtitle: 'Direct Multi-Model Integration',
    items: [
      'OpenAI, Anthropic Claude, Google Gemini, Groq & Ollama',
      'Custom Website Customer Support Chatbots',
      'Prompt Engineering, Intent Routing & Memory',
      'Automated FAQ Resolution & Escalation Flows',
    ],
  },
  {
    index: '02',
    title: 'AI Workflows & Automation',
    subtitle: 'Agentic & Scripted Pipelines',
    items: [
      'Agentic Workflows with OpenCode, Antigravity & Claude',
      'Social Media Comment & DM Reply Automation',
      'Automated Daily KPI & MIS Reporting Pipelines',
      'Webhooks, Scheduled Cron Scripts & API Connectors',
    ],
  },
  {
    index: '03',
    title: 'BI, Dashboards & Reporting',
    subtitle: 'Executive Decision Systems',
    items: [
      'Power BI (DAX, Star Schema, Drill-through, RLS)',
      'Tableau & Google Looker Studio Dashboards',
      'KPI Framework Design & Variance Reporting',
      'Sales, Inventory, HR & Operational Analytics',
    ],
  },
  {
    index: '04',
    title: 'Programming & Data Engineering',
    subtitle: 'Code-Backed Foundations',
    items: [
      'Python (Automation Scripts, APIs, Data Cleaning)',
      'SQL Queries, Joins, Profiling & Validation',
      'ETL Pipelines & Power Query Transformations',
      'Advanced Excel (XLOOKUP, Dynamic Arrays, Macros)',
    ],
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'support-chatbot',
    title: 'Multi-Model Customer Support Website Chatbot',
    category: 'ai-automation',
    categoryLabel: 'AI & Automation',
    stack: 'Gemini 4 · OpenAI · Claude · Python · Multimodal Widget',
    metric: 'Live AI Demo · Multimodal & SLA Routing',
    summary:
      'Interactive website customer support chatbot engineered with multi-model intent routing, context retention, image/screenshot inspection, and structured CRM human escalation handoff.',
    highlights: [
      'Live multi-turn Support Studio & Embeddable Website Widget supporting text and screenshot uploads.',
      'Structured JSON intent classification, priority SLA scoring (P1–P3), and one-click human ticket handoff.',
      'Direct API routing across Fast FAQ, Deep Technical Reasoning, and Strict Escalation profiles.',
    ],
    linkLabel: 'Explore on GitHub',
    linkUrl: 'https://github.com/syedjasim-analytics/-multimodel-support-chatbo',
    imageUrl: './images/project_teal_chatbot_1797403899285.jpg',
    hasLiveDemo: true,
  },
  {
    id: 'ai-automation-suite',
    title: 'Social Media Reply & Daily Reporting Automation Suite',
    category: 'ai-automation',
    categoryLabel: 'AI & Automation',
    stack: 'OpenCode · Antigravity · Claude · Python Scripts',
    metric: '60–70% Manual Workload Reduced',
    summary:
      'End-to-end automated workflow system managing social media comment/DM reply pipelines alongside scheduled daily reporting scripts for business operations.',
    highlights: [
      'Automated social media reply drafting and routing using agentic workflows (OpenCode & Antigravity).',
      'Scheduled daily KPI reporting scripts that aggregate operational data without manual spreadsheet assembly.',
      'Modular Python scripts designed to adapt across CRM, Sheets, and messaging touchpoints.',
    ],
    linkLabel: 'Explore on GitHub',
    linkUrl: 'https://github.com/syedjasim-analytics/social-reporting-automation-suite',
    imageUrl: './images/project_teal_automation_1797403900539.jpg',
  },
  {
    id: 'honda-bi',
    title: 'Honda Two-Wheeler BI Report',
    category: 'bi-analytics',
    categoryLabel: 'BI & Analytics',
    stack: 'Power BI · DAX · Data Modeling',
    metric: 'Rs 188M+ Sales · 23.86% Margin',
    summary:
      'Comprehensive automotive sales, profitability, and customer-rating analytics dashboard across states, bike segments, and payment modes.',
    highlights: [
      'Tracks Rs 188M+ total revenue and 23.86% gross profit margin with interactive regional drill-downs.',
      'Analyzes segment demand, dealer performance, and financing vs cash payment trends.',
      'Engineered with custom DAX measures and executive-ready bookmark navigation.',
    ],
    linkLabel: 'View Live Dashboard',
    linkUrl:
      'https://app.powerbi.com/view?r=eyJrIjoiZmU3NTZjYzEtMzE0NS00Y2Q1LTg0MWEtOGQxYTYzM2UxZjZjIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
    imageUrl: './images/project_teal_automotive_1797403903698.jpg',
  },
  {
    id: 'hospital-er',
    title: 'Hospital ER Analytics Dashboard',
    category: 'bi-analytics',
    categoryLabel: 'BI & Analytics',
    stack: 'Power BI · DAX · Healthcare KPIs',
    metric: 'Patient Flow & Wait-Time Insights',
    summary:
      'Emergency room operational analytics tracking patient admission volume, wait-time distribution, satisfaction scores, and department-wise referral trends.',
    highlights: [
      'Monitors peak-hour arrival surges, average wait duration, and patient satisfaction benchmarks.',
      'Breaks down demographic cohorts and inter-department referral bottlenecks.',
      'Built for hospital operations leadership to optimize shift allocation.',
    ],
    linkLabel: 'View Live Dashboard',
    linkUrl:
      'https://app.powerbi.com/view?r=eyJrIjoiOWU3MjdlNmYtZDNlZC00Mzc0LWFlOWUtMTAwY2FjODgwYzUwIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
    imageUrl: './images/project_teal_healthcare_1797403903702.jpg',
  },
  {
    id: 'aqi-dashboard',
    title: 'AQI Index Geospatial Analysis',
    category: 'bi-analytics',
    categoryLabel: 'BI & Analytics',
    stack: 'Power BI · Geospatial Mapping · DAX',
    metric: 'Multi-Region Air Quality Tracking',
    summary:
      'State-wise air quality intelligence dashboard featuring interactive geospatial maps, AQI trend tracking, and good/moderate/hazardous air-day breakdowns.',
    highlights: [
      'Live geospatial mapping comparing regional pollutant severity across cities.',
      'Seasonal trend decomposition showing air-quality shifts over time.',
    ],
    linkLabel: 'View Live Dashboard',
    linkUrl:
      'https://app.powerbi.com/view?r=eyJrIjoiNDM3YTkyMWYtZGUwNy00MmUzLTliNTktNjQ1MDJjZTM0MjhkIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
    visualType: 'aqi',
  },
  {
    id: 'housing-report',
    title: 'King County Housing Market Report',
    category: 'bi-analytics',
    categoryLabel: 'BI & Analytics',
    stack: 'Excel · Google Sheets · Pivot Tables',
    metric: '4,600+ Residential Sales Analyzed',
    summary:
      'End-to-end real estate pricing study covering 4,600+ residential transactions, isolating price drivers (bedrooms, condition, waterfront) and city-level trends.',
    highlights: [
      'Cleaned and profiled 4,600+ property records with dynamic KPI summary tables.',
      'Quantified waterfront, square-footage, and renovation multipliers for valuation guidance.',
    ],
    linkLabel: 'View Live Report',
    linkUrl:
      'https://docs.google.com/spreadsheets/d/1zoFvNmsPP1-9ZkCUeXt95uKB0V4rGPZu/edit?usp=sharing',
    visualType: 'housing',
  },
];

export const PORTFOLIO_CERTIFICATIONS: PortfolioCertification[] = [
  {
    id: 'power-bi-cert',
    title: 'Microsoft Power BI Certification',
    issuer: 'Skill Course',
    date: 'Dec 2025',
    url: 'https://drive.google.com/file/d/1Xg8q9CZVw6htXBmL7hjwp8da2jJXpayT/view?usp=sharing',
  },
  {
    id: 'excel-ai-cert',
    title: 'Microsoft Excel with AI Masterclass',
    issuer: 'ISO 9001:2015 Certified',
    date: 'Dec 2025',
    url: 'https://exam.skillcourse.in/student/view_certificate?uid=SC-DFDAF2E0B7',
  },
];
