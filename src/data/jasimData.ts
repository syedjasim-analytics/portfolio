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
    roleTitle: 'ANALYTICS ENGINEER & BI DEVELOPER | FABRIC, AZURE & POWER BI',
    contact: { ...BASE_CONTACT },
    summary:
      'Analytics Engineer & BI Developer based in Karachi with 2+ years of hands-on experience designing Microsoft Fabric Medallion lakehouses, Star Schema Power BI dashboards, DAX models, and automated reporting pipelines. Built an end-to-end Fabric Lakehouse (10,800 raw → 9,993 clean rows, Direct Lake, RLS) isolating -$135.4K in discount losses, plus 4 live Power BI reports covering $2.30M+ sales, Rs 188M+ automotive revenue, and 50,000+ records. Seeking full-time or remote BI Developer, Analytics Engineer, or Junior Data Engineer roles.',
    skills: [
      {
        id: 'bi',
        category: 'BI, Star Schema & Power BI',
        items:
          'Power BI (DAX, Star Schema, Direct Lake, Time Intelligence, Drill-through, RLS, .pbip/.pbir), Tableau, Looker Studio, KPI & Executive MIS Reporting',
        visible: true,
      },
      {
        id: 'cloud',
        category: 'Cloud Data Engineering (Fabric & Azure)',
        items:
          'Microsoft Fabric (OneLake, Lakehouse, Data Pipelines, PySpark, Direct Lake), Delta Lake, Medallion Architecture (Bronze/Silver/Gold), Azure (Data Factory, ADLS Gen2, Azure SQL)',
        visible: true,
      },
      {
        id: 'technical',
        category: 'Programming & Data Tools',
        items:
          'SQL, Python (PySpark, ETL & Automation Scripts, APIs, Data Cleaning), Power Query, Advanced Excel (Pivot Tables, XLOOKUP, Dynamic Arrays, Macros)',
        visible: true,
      },
      {
        id: 'workflows',
        category: 'Reporting Pipelines & Workflows',
        items:
          'Scheduled Daily KPI Reporting Pipelines, Fabric REST API Deployment, Webhook/API Integration, Agentic Workflows (OpenCode, Antigravity, Claude)',
        visible: true,
      },
      {
        id: 'genai',
        category: 'Generative AI & LLM APIs',
        items:
          'Direct Multi-Model API Integration (OpenAI, Anthropic Claude, Google Gemini, Groq, Ollama), Prompt Engineering, Automated Reporting Workflows',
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
          'Built an end-to-end Microsoft Fabric Medallion Lakehouse (Bronze/Silver/Gold Delta tables, 20/20 Spark jobs) processing 10,800 rows to 9,993 Star Schema records with 806 quarantined',
          'Modeled Direct Lake semantic layer (sm_retail_gold) with 14 DAX measures, RLS (Region_East_Only), and a 2-page PBIP/PBIR report isolating -$135.4K in 30%+ discount losses',
          'Published 4 live interactive Power BI dashboards across retail ($2.30M sales / $286K profit), automotive (Rs 188M+ revenue), hospital ER, and geospatial AQI on 50,000+ record datasets',
          'Automated daily KPI reporting pipelines and executive decision packs using Python, SQL, Power Query, and Git-backed .pbip workflows',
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
        id: 'fabric-medallion-retail',
        title: 'Microsoft Fabric Retail Medallion Lakehouse & Profit-Leak Dashboard',
        stack: 'Microsoft Fabric, OneLake, PySpark, Delta Lake, Direct Lake, DAX, RLS, PBIP',
        description:
          'End-to-end Bronze/Silver/Gold lakehouse (10,800 raw → 806 quarantined → 9,993 Gold rows), 14 DAX measures, RLS, and 2-page PBIR dashboard isolating -$135.4K in 30%+ discount losses',
        linkLabel: 'View on GitHub',
        linkUrl: 'https://github.com/syedjasim-analytics/retail-medallion-fabric',
        visible: true,
      },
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
