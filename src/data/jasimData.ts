import {
  CvDocument,
  EnrichmentAnswers,
  LinkedInKit,
} from '../types/cv';

export const BASE_CONTACT = {
  phone: '+92 331 2007824',
  email: 'syedjasim101@gmail.com',
  portfolioLabel: 'Portfolio',
  portfolioUrl: 'https://syedjasim-analytics.github.io/portfolio/',
  linkedinLabel: 'LinkedIn',
  linkedinUrl: 'https://www.linkedin.com/in/syed-jasim-ali/',
  githubLabel: 'GitHub',
  githubUrl: 'https://github.com/syedjasim-analytics',
  location: 'Karachi, Pakistan',
};

export function buildInitialCvDocument(): CvDocument {
  return {
    fullName: 'MUHAMMAD JASIM ALI',
    roleTitle: 'DATA & AI AUTOMATION SPECIALIST',
    contact: { ...BASE_CONTACT },
    summary:
      'Data & AI Automation Specialist based in Karachi with 2+ years of hands-on experience building BI dashboards, automated reporting pipelines, and Generative AI workflows. Skilled in direct multi-model LLM API integration (OpenAI, Claude, Gemini), custom website customer support chatbots, and social media & daily reporting automation using Python, OpenCode, and Antigravity. Proficient in Power BI, DAX, SQL, and Advanced Excel—cutting manual reporting effort by 60-70%. Seeking a full-time or remote role as a Data & AI Automation Specialist, AI Workflow Engineer, or BI Analyst.',
    skills: [
      {
        id: 'genai',
        category: 'Generative AI & LLM APIs',
        items:
          'Direct Multi-Model API Integration (OpenAI, Anthropic Claude, Google Gemini, Groq, Ollama), Custom Website Customer Support Chatbots, Prompt Engineering, Context & Intent Routing',
        visible: true,
      },
      {
        id: 'automation',
        category: 'AI Workflows & Automation',
        items:
          'Agentic Workflows (Antigravity, OpenCode, Claude), Social Media Reply & DM Automation, Automated Daily Reporting Pipelines, End-to-End Process Scripting & Webhook/API Integration',
        visible: true,
      },
      {
        id: 'bi',
        category: 'BI, Dashboards & Reporting',
        items:
          'Power BI (DAX, Data Modeling, Drill-through, Bookmarks, Row-Level Security), Tableau, Looker Studio, KPI Framework Design, MIS & Executive Reporting',
        visible: true,
      },
      {
        id: 'technical',
        category: 'Programming & Data Engineering',
        items:
          'Python (Automation Scripts, APIs, Data Cleaning), SQL, ETL, Power Query, Advanced Excel (Pivot Tables, XLOOKUP, Dynamic Arrays, Macros)',
        visible: true,
      },
    ],
    experience: [
      {
        id: 'artistic-milliners',
        role: 'R&D Coordinator (Program & Reporting)',
        company: 'Artistic Milliners, AM4 Division',
        period: 'Mar 2026 - Sep 2026',
        location: 'Korangi Industrial Area, Karachi',
        bullets: [
          'Inspected daily wash and fabric batch results, logging quality and shade-match data into structured Excel trackers for the Dyeing Department',
          'Maintained dyeing recipe records (chemical ratios, wash cycles, shade parameters) for accurate R&D historical reference',
          'Generated daily data logs and progress summary reports for Incharge, Deputy Manager, and Manager across program records',
          'Compiled and communicated program status updates on behalf of management to internal teams and external merchants',
        ],
        visible: true,
      },
      {
        id: 'freelance',
        role: 'Data & AI Automation Specialist',
        company: 'Freelance, Client Engagements',
        period: 'January 2024 - Present',
        location: 'Karachi, Pakistan',
        bullets: [
          'Engineered direct multi-model LLM API integrations (OpenAI, Claude, Gemini) and custom website customer support chatbots with automated FAQ and intent handling',
          'Built end-to-end AI workflow automations using OpenCode, Antigravity, and Python scripts for social media reply management and daily reporting pipelines',
          'Delivered 10+ end-to-end Power BI solutions across retail, HR, finance, and operations on 50,000+ record datasets, cutting manual reporting effort by 60-70%',
          'Translated stakeholder requirements into automated KPI dashboards, scripts, and AI-assisted operational workflows for faster decision-making',
        ],
        visible: true,
      },
    ],
    projects: [
      {
        id: 'support-chatbot',
        title: 'Multi-Model Customer Support Website Chatbot',
        stack: 'OpenAI / Claude / Gemini APIs, Python, Web Widget',
        description:
          'Custom website customer support chatbot with direct multi-LLM API integration, structured prompt routing, context retention, and automated query resolution',
        linkLabel: 'Launch Live Chatbot',
        linkUrl: 'https://syedjasim-analytics.github.io/portfolio/?demo=chatbot',
        visible: true,
      },
      {
        id: 'ai-automation-suite',
        title: 'Social Media Reply & Daily Reporting Automation Suite',
        stack: 'OpenCode, Antigravity, Claude, Python Scripts',
        description:
          'Automated workflows handling social media comment/DM reply management and scheduled daily KPI reporting pipelines with code-driven scripts',
        linkLabel: 'View on GitHub',
        linkUrl: 'https://github.com/syedjasim-analytics/social-reporting-automation-suite',
        visible: true,
      },
      {
        id: 'aqi-dashboard',
        title: 'AQI Index Analysis Dashboard',
        stack: 'Power BI, Geospatial Mapping',
        description:
          'State-wise air quality analysis with live map, AQI trend tracking, and good/bad air-day breakdown across regions',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiNDM3YTkyMWYtZGUwNy00MmUzLTliNTktNjQ1MDJjZTM0MjhkIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
        visible: true,
      },
      {
        id: 'hospital-er',
        title: 'Hospital ER Analytics Dashboard',
        stack: 'Power BI, DAX',
        description:
          'Emergency room analytics tracking patient volume, wait times, satisfaction scores, and department-wise referral trends',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiOWU3MjdlNmYtZDNlZC00Mzc0LWFlOWUtMTAwY2FjODgwYzUwIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
        visible: true,
      },
      {
        id: 'honda-bi',
        title: 'Honda Two-Wheeler BI Report',
        stack: 'Power BI, DAX',
        description:
          'Sales, profitability, and customer-rating analytics across states, bike segments, and payment modes, tracking Rs 188M+ sales and 23.86% profit margin',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiZmU3NTZjYzEtMzE0NS00Y2Q1LTg0MWEtOGQxYTYzM2UxZjZjIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
        visible: true,
      },
      {
        id: 'housing-report',
        title: 'King County Housing Market Report',
        stack: 'Excel, Google Sheets, Pivot Tables',
        description:
          'Analysis of 4,600+ residential sales with data cleaning, KPI summary, price-driver breakdown, and city-level pricing trends',
        linkLabel: 'View Live Report',
        linkUrl:
          'https://docs.google.com/spreadsheets/d/1zoFvNmsPP1-9ZkCUeXt95uKB0V4rGPZu/edit?usp=sharing',
        visible: false,
      },
    ],
    certifications: [
      {
        id: 'power-bi-cert',
        text: 'Microsoft Power BI Certification - Skill Course | Dec 2025',
        url: 'https://drive.google.com/file/d/1Xg8q9CZVw6htXBmL7hjwp8da2jJXpayT/view?usp=sharing',
        visible: true,
      },
      {
        id: 'excel-ai-cert',
        text: 'Microsoft Excel with AI Masterclass - ISO 9001:2015 Certified | Dec 2025',
        url: 'https://exam.skillcourse.in/student/view_certificate?uid=SC-DFDAF2E0B7',
        visible: true,
      },
    ],
    education: [
      {
        id: 'dae',
        degree: 'Diploma of Associate Engineering (DAE)',
        institution: 'Memon Industrial & Technical Institute, Karachi',
        details: '2023 - Present | Top 5% of cohort',
        visible: true,
      },
      {
        id: 'matric',
        degree: 'Matriculation',
        institution: 'Iqra Foundation High School, Karachi',
        details: 'Scored 800+ / 1100 marks',
        visible: true,
      },
    ],
    moreWorkText:
      'More projects, dashboards, and AI automation scripts are available on my Portfolio (syedjasim-analytics.github.io/portfolio/) and GitHub: github.com/syedjasim-analytics',
    moreWorkUrl: 'https://github.com/syedjasim-analytics',
  };
}

export const INITIAL_LINKEDIN_KIT: LinkedInKit = {
  headlines: [
    {
      id: 'hl-hybrid',
      target: 'Recommended (Data & AI Automation Specialist)',
      text: 'Data & AI Automation Specialist | LLM API Integration (OpenAI, Claude, Gemini) · Custom Website Chatbots · Power BI · SQL · Python | Automating Workflows & Dashboards',
    },
    {
      id: 'hl-ai',
      target: 'Alternative (AI Workflows & Chatbots)',
      text: 'Data & AI Automation Specialist | Multi-Model LLM APIs · OpenCode & Antigravity Workflows · Social Media & Daily Reporting Automation · Python · Power BI | Open to Remote',
    },
  ],
  aboutBio: `I am a Data & AI Automation Specialist bridging Business Intelligence and Generative AI—turning raw data, repetitive operations, and customer touchpoints into reliable, code-driven systems.

Over the past 2+ years across R&D reporting at Artistic Milliners and freelance client engagements, I have helped teams eliminate 60–70% of manual reporting and operational workload by combining solid analytics with practical AI engineering.

What I Build & Deliver:
• Direct Multi-Model LLM API Integrations: Production integrations across OpenAI, Anthropic Claude, Google Gemini, Groq, and local/open-source models.
• Custom Website Customer Support Chatbots: End-to-end support bots built with structured prompt routing, context retention, and automated FAQ resolution.
• Agentic & Business Workflow Automations: Code + script pipelines powered by Python, OpenCode, Claude, and Antigravity for automated social media reply management, daily KPI reporting, and custom business processes.
• Business Intelligence & Data Pipelines: Interactive Power BI dashboards (DAX, Power Query, RLS), SQL queries, and Advanced Excel trackers tested on 50,000+ record datasets.

Core Stack: Python · SQL · Power BI (DAX) · OpenAI / Claude / Gemini APIs · OpenCode · Antigravity · Advanced Excel · ETL & Power Query

Explore my work:
• Portfolio: https://syedjasim-analytics.github.io/portfolio/
• GitHub: https://github.com/syedjasim-analytics
• Email: syedjasim101@gmail.com

Open to full-time, contract, and remote opportunities in Data & AI Automation, BI Development, and AI Workflow Engineering.`,
  bannerTitle: 'DATA & AI AUTOMATION SPECIALIST',
  bannerSubtitle:
    'LLM APIs · Custom Support Chatbots · Automated Workflows · Power BI & SQL',
  featuredTips: [
    'Pin your Portfolio website (https://syedjasim-analytics.github.io/portfolio/) as your top Featured link.',
    'Pin your Multi-Model Customer Support Website Chatbot or Social Media Automation workflow demo.',
    'Pin your live Power BI Dashboards (AQI Index, Hospital ER, Honda Two-Wheeler) in Featured.',
  ],
  topSkills: [
    'Generative AI',
    'Large Language Models (LLM)',
    'API Integration',
    'AI Workflow Automation',
    'Chatbot Development',
    'Python',
    'Microsoft Power BI',
    'DAX',
    'SQL',
    'Prompt Engineering',
  ],
};

export const INITIAL_ENRICHMENT: EnrichmentAnswers = {
  chatbotRepoOrDemoUrl: '',
  automationToolsExtra: '',
  clientImpactMetric: '',
  workPreference: 'Open to Full-Time, Remote & Contract',
  additionalProjectsNote: '',
};
