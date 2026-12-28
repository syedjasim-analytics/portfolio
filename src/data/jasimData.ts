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
    roleTitle: 'DATA ANALYST & POWER BI DEVELOPER',
    contact: { ...BASE_CONTACT },
    summary:
      'Data Analyst & Power BI Developer based in Karachi with hands-on experience designing Star Schema Power BI dashboards, DAX models, and Excel/Power Query reporting workflows. Published 4 interactive Power BI reports analyzing $2.30M in retail sales, Rs 188M+ in automotive revenue, hospital ER operations, and regional air quality data. Currently learning Microsoft Azure (Data Factory, ADLS Gen2, Azure SQL) and AWS fundamentals. Seeking a full-time or remote Data Analyst or Power BI Developer role.',
    skills: [
      {
        id: 'bi',
        category: 'Power BI & Visualization',
        items:
          'Power BI Desktop & Service (DAX, Star Schema Modeling, Power Query, Drill-through, Bookmarks, Row-Level Security, .pbip), Tableau, Looker Studio, Executive KPI Design',
        visible: true,
      },
      {
        id: 'technical',
        category: 'Data & Programming',
        items:
          'SQL, Advanced Excel (Pivot Tables, XLOOKUP, Dynamic Arrays, Macros), Python (data cleaning & reporting scripts), Data Validation & Profiling',
        visible: true,
      },
      {
        id: 'reporting',
        category: 'Reporting & Operations',
        items:
          'MIS & Daily Program Reporting, Stakeholder Requirements, Git & GitHub',
        visible: true,
      },
      {
        id: 'learning',
        category: 'Currently Learning',
        items:
          'Microsoft Azure (Data Factory, ADLS Gen2, Azure SQL) and AWS fundamentals',
        visible: true,
      },
    ],
    experience: [
      {
        id: 'freelance',
        role: 'Data Analyst & Power BI Developer',
        company: 'Freelance, Client Engagements',
        period: 'Jan 2024 - Present',
        location: 'Karachi, Pakistan',
        bullets: [
          'Published 4 live interactive Power BI dashboards across retail ($2.30M sales / $286K profit, 12.5% margin), automotive (Rs 188M+ sales, 23.86% margin), healthcare ER operations, and geospatial AQI analysis',
          'Built Star Schema semantic models, custom DAX measures, and Git-backed .pbip reporting files for clean version control and review',
          'Prepared stakeholder-ready KPI summaries and repeatable Power Query and Excel data cleaning workflows for recurring sales and operations reviews',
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
          'Two-page executive Power BI report analyzing 9,994 retail orders (5,009 unique orders), $2.30M in sales, and $286K profit (12.5% margin) to isolate state revenue and discount-driven profit leaks',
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
          'Sales, profitability, and customer-rating analytics across states, bike segments, and payment modes, tracking Rs 188M+ sales and 23.86% gross profit margin',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiZmU3NTZjYzEtMzE0NS00Y2Q1LTg0MWEtOGQxYTYzM2UxZjZjIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
        visible: true,
      },
      {
        id: 'hospital-er',
        title: 'Hospital ER Analytics Dashboard',
        stack: 'Power BI, DAX, Power Query',
        description:
          'Emergency room analytics tracking patient admission volume, wait-time distribution, satisfaction scores, and department-wise referral trends',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiOWU3MjdlNmYtZDNlZC00Mzc0LWFlOWUtMTAwY2FjODgwYzUwIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
        visible: true,
      },
      {
        id: 'aqi-dashboard',
        title: 'AQI Index Geospatial Analysis',
        stack: 'Power BI, Geospatial Mapping, DAX',
        description:
          'State-wise air quality analysis with map visuals, AQI trend tracking, and good, moderate, and hazardous air-day breakdowns across regions',
        linkLabel: 'View Live Dashboard',
        linkUrl:
          'https://app.powerbi.com/view?r=eyJrIjoiNDM3YTkyMWYtZGUwNy00MmUzLTliNTktNjQ1MDJjZTM0MjhkIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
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
      'Live Power BI dashboards and additional work are available on my Portfolio (syedjasim-analytics.github.io/portfolio/) and GitHub (github.com/syedjasim-analytics).',
    moreWorkUrl: 'https://github.com/syedjasim-analytics',
  };
}
