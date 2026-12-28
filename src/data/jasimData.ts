import { CvDocument } from '../types/cv';

export const BASE_CONTACT = {
  phone: '+92 331 2007824',
  email: 'syedjasim76@gmail.com',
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
    roleTitle: 'ANALYTICS ENGINEER & BI DEVELOPER | AZURE & POWER BI',
    contact: { ...BASE_CONTACT },
    summary:
      'Analytics Engineer & BI Developer based in Karachi with 2+ years of hands-on experience designing Star Schema Power BI dashboards, DAX models, and automated reporting pipelines—building cloud ETL skills on Microsoft Azure (Data Factory, ADLS Gen2, Azure SQL) with secondary AWS exposure. Published 4 interactive Power BI reports analyzing $2.30M+ in retail sales, Rs 188M+ in automotive revenue, and 50,000+ operational records. Seeking a full-time or remote BI Developer, Analytics Engineer, or Junior Azure Data Engineer role.',
    skills: [
      {
        id: 'bi',
        category: 'BI, Star Schema & Power BI',
        items:
          'Power BI (DAX, Star Schema Modeling, Drill-through, Bookmarks, Row-Level Security, .pbip), Tableau, Looker Studio, KPI Framework Design, MIS & Executive Reporting',
        visible: true,
      },
      {
        id: 'cloud',
        category: 'Cloud Data Engineering (Azure & AWS)',
        items:
          'Microsoft Azure (Data Factory, ADLS Gen2, Azure SQL), Medallion Architecture (Bronze/Silver/Gold), Parquet & Partitioning, AWS Track (S3, Glue PySpark, Athena, Lambda)',
        visible: true,
      },
      {
        id: 'technical',
        category: 'Programming & Data Tools',
        items:
          'SQL, Python (ETL & Automation Scripts, APIs, Data Cleaning), Power Query, Advanced Excel (Pivot Tables, XLOOKUP, Dynamic Arrays, Macros)',
        visible: true,
      },
      {
        id: 'workflows',
        category: 'Reporting Pipelines & Workflows',
        items:
          'Scheduled Daily KPI Reporting Pipelines, Social Media Reply & DM Automation, Webhook/API Integration, Agentic Workflows (OpenCode, Antigravity, Claude)',
        visible: true,
      },
      {
        id: 'genai',
        category: 'Generative AI & LLM APIs',
        items:
          'Direct Multi-Model API Integration (OpenAI, Anthropic Claude, Google Gemini, Groq, Ollama), Custom Website Customer Support Chatbots, Intent Routing',
        visible: true,
      },
    ],
    experience: [
      {
        id: 'freelance',
        role: 'BI & Analytics Engineer',
        company: 'Freelance, Client Engagements',
        period: 'January 2024 - Present',
        location: 'Karachi, Pakistan',
        bullets: [
          'Published 4 live interactive Power BI dashboards across retail ($2.30M sales / $286K profit), automotive (Rs 188M+ revenue), healthcare ER operations, and geospatial AQI tracking on 50,000+ record datasets',
          'Built Star Schema semantic models, custom DAX measures, and Git-backed .pbip reporting workflows designed for clean Azure ADLS Gen2 / SQL serving layers',
          'Automated scheduled daily KPI reporting pipelines and multi-model LLM integrations (OpenAI, Claude, Gemini) using Python, OpenCode, and Antigravity',
          'Translated stakeholder requirements into executive dashboards and structured decision packs for regional sales and operations review',
        ],
        visible: true,
      },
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
    ],
    projects: [
      {
        id: 'global-sales-bi',
        title: 'US Superstore Executive Sales & Profit Leak Dashboard',
        stack: 'Power BI (.pbip), DAX, Star Schema Modeling',
        description:
          'Two-page executive Power BI report analyzing 9,994 retail orders ($2.30M sales, $286K profit, 12.5% margin) to isolate state revenue and discount-driven profit leaks',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiYmMzYjdhNWQtNDBmOC00NWE3LWE0MzItYjY2M2M4NTA3ZDQ1IiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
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
        id: 'aqi-dashboard',
        title: 'AQI Index Geospatial Analysis Dashboard',
        stack: 'Power BI, Geospatial Mapping, DAX',
        description:
          'State-wise air quality analysis with live map, AQI trend tracking, and good/bad air-day breakdown across regions',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiNDM3YTkyMWYtZGUwNy00MmUzLTliNTktNjQ1MDJjZTM0MjhkIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
        visible: true,
      },
      {
        id: 'llm-chatbot',
        title: 'Multi-Model Customer Support Website Chatbot',
        stack: 'OpenAI / Claude / Gemini APIs, Python, Web Widget',
        description:
          'Custom website customer support chatbot with direct multi-LLM API integration, structured prompt routing, context retention, and automated query resolution',
        linkLabel: 'Launch Live Chatbot',
        linkUrl: 'https://syedjasim-analytics.github.io/portfolio/?demo=chatbot',
        visible: true,
      },
      {
        id: 'automation-suite',
        title: 'Social Media Reply & Daily Reporting Automation Suite',
        stack: 'OpenCode, Antigravity, Claude, Python Scripts',
        description:
          'Automated workflows handling social media comment/DM reply management and scheduled daily KPI reporting pipelines with code-driven scripts',
        linkLabel: 'View on GitHub',
        linkUrl: 'https://github.com/syedjasim-analytics/social-reporting-automation-suite',
        visible: true,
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
      'More live Power BI dashboards and reporting repositories are available on my Portfolio (syedjasim-analytics.github.io/portfolio) and GitHub: github.com/syedjasim-analytics',
    moreWorkUrl: 'https://github.com/syedjasim-analytics',
  };
}
