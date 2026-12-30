export type ProjectFilterCategory =
  | 'All'
  | 'Data Engineering'
  | 'Sales'
  | 'Automotive'
  | 'Healthcare'
  | 'Environment';

export interface ProjectHighlight {
  label: string;
  value: string;
}

export interface ProjectSlide {
  src: string;
  title: string;
  caption: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectFilterCategory, 'All'>;
  stack: string;
  businessProblem: string;
  whatIBuilt: string;
  dataModel: string;
  insight: string;
  liveUrl: string;
  screenshotUrl?: string;
  screenshotAlt: string;
  repoSummary?: string;
  repoHighlights?: ProjectHighlight[];
  slides?: ProjectSlide[];
  deckPdfUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  details: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface PortfolioCertification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url: string;
}

export interface PipelineStep {
  id: string;
  label: string;
  summary: string;
  detail: string;
}

export interface KpiCounterItem {
  id: string;
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  source: string;
}

export const PORTFOLIO_PROFILE = {
  name: 'Muhammad Jasim Ali',
  badge: 'Full-Time & Remote',
  heroHeadline:
    'I find where businesses lose money, and show it on one screen.',
  heroBio:
    'Data Analyst and Power BI Developer. I build star schema models, DAX measures and executive dashboards that turn raw sales and operations data into clear decisions.',
  aboutParagraphs: [
    'Most reports show what happened. I build the ones that explain why.',
    'In my US Superstore analysis of 9,994 order lines, I traced profit leaks to heavy discounting and showed which states drive revenue. I have applied the same approach to automotive sales, hospital emergency operations and air quality data, all published as live Power BI dashboards you can explore on this site.',
    'My background is practical. As an R&D Coordinator at Artistic Milliners, a denim manufacturer, I tracked daily batch quality and reported progress to management. That taught me a dashboard is only useful if the person reading it knows what to do next.',
    'I work across Power BI, DAX, Power Query, SQL and Advanced Excel, and I am currently learning Azure data engineering.',
    'Open to Data Analyst and BI Developer roles, on-site or remote.',
  ],
  currentlyLearning:
    'Cloud stack: Microsoft Fabric (OneLake, Lakehouse, PySpark, Direct Lake) and Microsoft Azure (Data Factory, ADLS Gen2, Azure SQL).',
  portraitUrl: './images/jasim-ali-dslr-studio-suit_b2e27848.png',
  email: 'syedjasim76@gmail.com',
  phone: '+92 331 2007824',
  phoneHref: 'tel:+923312007824',
  linkedinUrl: 'https://www.linkedin.com/in/syed-jasim-ali/',
  githubUrl: 'https://github.com/syedjasim-analytics',
  portfolioUrl: 'https://syedjasim-analytics.github.io/portfolio/',
};

export const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 'raw-data',
    label: 'Raw Data',
    summary: 'Start with real sales, operations, or daily tracker exports.',
    detail:
      'Orders, dealer records, patient visits, air quality readings, or Excel logs are inspected first to understand grain, missing values, and business definitions.',
  },
  {
    id: 'power-query',
    label: 'Power Query',
    summary: 'Clean, standardize, and shape data once so refreshes stay repeatable.',
    detail:
      'Null handling, data types, column naming, and lookup merges are documented inside Power Query steps instead of manual spreadsheet edits.',
  },
  {
    id: 'star-schema',
    label: 'Star Schema',
    summary: 'Separate fact tables from dimensions for fast, trustworthy filtering.',
    detail:
      'Sales or operational events sit in fact tables linked cleanly to calendar, geography, product, or department dimensions so totals reconcile accurately.',
  },
  {
    id: 'dax',
    label: 'DAX',
    summary: 'Write reusable measures that respond dynamically to every slicer.',
    detail:
      'Revenue, profit, margin, volume, and trend calculations live inside the semantic model rather than hardcoded columns, keeping KPI definitions consistent.',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    summary: 'Present one clear executive view built for the next decision.',
    detail:
      'Focused page layouts, drill-through paths, and clear hierarchy help readers spot where performance changes and what to investigate next.',
  },
];

export const VERIFIED_KPI_COUNTERS: KpiCounterItem[] = [
  {
    id: 'dashboards',
    target: 4,
    label: 'Live BI dashboards',
    source: 'Published on Power BI',
  },
  {
    id: 'orders',
    target: 9994,
    label: 'Order lines analyzed',
    source: 'US Superstore dataset',
  },
  {
    id: 'superstore-sales',
    target: 2.3,
    decimals: 2,
    prefix: '$',
    suffix: 'M',
    label: 'US Superstore sales',
    source: '$286K profit · 12.5% margin',
  },
  {
    id: 'honda-sales',
    target: 188,
    prefix: 'Rs ',
    suffix: 'M+',
    label: 'Honda BI sales',
    source: '23.86% gross profit margin',
  },
];

export const PROJECT_FILTERS: ProjectFilterCategory[] = [
  'All',
  'Data Engineering',
  'Sales',
  'Automotive',
  'Healthcare',
  'Environment',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'fabric-medallion-retail',
    title: 'Microsoft Fabric Retail Medallion Lakehouse & Profit-Leak Dashboard',
    subtitle: 'End-to-end Bronze / Silver / Gold lakehouse & Direct Lake BI',
    category: 'Data Engineering',
    stack: 'Microsoft Fabric, OneLake, PySpark, Delta Lake, Direct Lake, DAX, RLS, PBIP/PBIR',
    businessProblem:
      'Leadership needed governed, auditable retail analytics separating invalid source records from clean orders while tracing where heavy discounting erased profit across states and products.',
    whatIBuilt:
      'A live Microsoft Fabric workspace (retail-medallion-fabric) with lh_bronze, lh_silver, and lh_gold Delta lakehouses running 20/20 PySpark jobs, paired with Direct Lake semantic model sm_retail_gold and a 2-page dark-gold PBIR dashboard (21 visuals, 0 validate errors) deployed via Fabric REST API.',
    dataModel:
      'Star Schema in Delta Lake (fact_sales → dim_date, dim_customer, dim_product, dim_region) with 4 *:1 single-direction relationships, 14 DAX measures (11 Profit-Leak KPIs + 3 Time Intelligence), marked date table, and Region_East_Only RLS (East Sales $669,570.50, Profit $89,289.86, 552 loss orders).',
    insight:
      '10,800 raw rows → 806 quarantined (invalid/missing order date) → 1 deduplicated → 9,993 clean rows ($2.30M sales, $286.4K profit, 12.47% margin). Discounts at 30%+ (1,392 lines, $362.5K sales) lose -$135,364.00 (-37.34% margin, 1,347 loss lines) — wiping out 42.2% of full-price profit. Worst states: Texas -$25,729.36, Ohio -$16,959.32, Pennsylvania -$15,559.96; top loss product: Cubify CubeX 3D Printer Double Head Print (-$8,879.97).',
    liveUrl: 'https://github.com/syedjasim-analytics/retail-medallion-fabric',
    screenshotAlt:
      'Microsoft Fabric Retail Medallion Lakehouse repository and verified execution summary',
    repoSummary:
      'Public GitHub repository with PySpark Medallion notebooks, live DAX verification docs, data dictionary, PBIP/PBIR report source, custom dark-gold theme, and generator script. (The live Fabric workspace report requires Microsoft authentication.)',
    repoHighlights: [
      { label: 'Medallion Pipeline (Bronze → Gold)', value: '10,800 raw → 806 quar. → 9,993 clean' },
      { label: 'Headline Sales · Profit · Margin', value: '$2.30M · $286.4K · 12.47%' },
      { label: '30%+ Discount Profit Leak', value: '-$135,364.00 (-37.34% margin)' },
      { label: 'Direct Lake · PBIR Report', value: '14 DAX · RLS · 21 Visuals' },
    ],
    deckPdfUrl: './linkedin-pack/retail_medallion_linkedin_carousel.pdf',
    slides: [
      {
        src: './linkedin-pack/01_slide_overview.png',
        title: '01 · Executive Overview (Page 1)',
        caption: 'Live dark-gold Fabric dashboard: $2.30M sales, $286.4K profit, 12.47% margin, and -$135.4K high-risk discount loss.',
      },
      {
        src: './linkedin-pack/post2_parson_6pm_root_cause.png',
        title: '02 · Root Cause & Action Plan (Page 2)',
        caption: 'Worst states (Texas -$25.7K), Avg Discount vs Profit scatter, top loss-making products, and manager-approval guardrail.',
      },
      {
        src: './linkedin-pack/02_slide_architecture.png',
        title: '03 · Medallion Architecture',
        caption: 'Three governed OneLake Delta lakehouses inside retail-medallion-fabric: lh_bronze → lh_silver → lh_gold → Direct Lake BI.',
      },
      {
        src: './linkedin-pack/03_slide_spark_dq.png',
        title: '04 · PySpark DQ & Quarantine',
        caption: '20 of 20 Spark jobs succeeded live: 10,800 raw → 806 quarantined (invalid/missing order date) → 1 deduped → 9,993 clean.',
      },
      {
        src: './linkedin-pack/04_slide_gold_table.png',
        title: '05 · Gold Layer Profit Leak',
        caption: 'Direct lh_gold.dbo.agg_discount_profit_leak preview reconciling every discount band against live DAX.',
      },
      {
        src: './linkedin-pack/05_slide_star_schema.png',
        title: '06 · Star Schema & Direct Lake',
        caption: 'sm_retail_gold semantic model with 4 single-direction *:1 relationships, 14 DAX measures, RLS, and Direct Lake live mode.',
      },
      {
        src: './linkedin-pack/06_slide_action_plan.png',
        title: '07 · Takeaways & RLS Proof',
        caption: 'Top loss states, 3/17 net-loss sub-categories, policy recommendation, and verified Region_East_Only RLS metrics.',
      },
    ],
  },
  {
    id: 'global-sales-bi',
    title: 'US Superstore Executive Sales & Profit Leak Dashboard',
    subtitle: 'Retail sales and margin analysis',
    category: 'Sales',
    stack: 'Power BI (.pbip), DAX, Star Schema Modeling',
    businessProblem:
      'Leadership needed a single view across 9,994 retail orders (5,009 unique orders) to see which states generated sales and where discounting was eroding net profit.',
    whatIBuilt:
      'A two-page Star Schema Power BI report saved in Git-friendly .pbip format. Page 1 tracks overall sales, profit, margin, and regional share; Page 2 isolates loss-making sub-categories and discount bands.',
    dataModel:
      'Built as a Star Schema semantic model in Power BI (.pbip format) covering 9,994 order lines (5,009 unique orders), with custom DAX measures for sales, profit, margin, regional share, and discount-band profitability.',
    insight:
      'Across $2.30M in total sales, net profit stood at $286K (12.5% margin), showing that high revenue alone did not guarantee healthy profitability in heavily discounted segments.',
    liveUrl:
      'https://app.powerbi.com/view?r=eyJrIjoiYmMzYjdhNWQtNDBmOC00NWE3LWE0MzItYjY2M2M4NTA3ZDQ1IiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
    screenshotAlt:
      'US Superstore Executive Sales & Profit Leak Power BI dashboard preview',
  },
  {
    id: 'honda-bi',
    title: 'Honda Two-Wheeler BI Report',
    subtitle: 'Automotive sales and dealer profitability',
    category: 'Automotive',
    stack: 'Power BI, DAX, Data Modeling',
    businessProblem:
      'Sales and finance teams lacked a consolidated breakdown of motorcycle revenue, profitability, and customer feedback across states, bike segments, and payment modes.',
    whatIBuilt:
      'An interactive Power BI dashboard with custom DAX measures, regional drill-downs, and bookmark navigation comparing state sales, segment demand, financing vs. cash mix, and customer ratings.',
    dataModel:
      'Structured Power BI data model linking sales transactions with state, bike segment, payment mode, and customer rating breakdowns, powered by custom DAX measures for revenue and gross profit margin.',
    insight:
      'The report tracks Rs 188M+ in sales at a 23.86% gross profit margin, making it straightforward to compare which regions and bike segments drive margin rather than just volume.',
    liveUrl:
      'https://app.powerbi.com/view?r=eyJrIjoiZmU3NTZjYzEtMzE0NS00Y2Q1LTg0MWEtOGQxYTYzM2UxZjZjIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
    screenshotAlt: 'Honda Two-Wheeler BI Power BI dashboard preview',
  },
  {
    id: 'hospital-er',
    title: 'Hospital ER Analytics Dashboard',
    subtitle: 'Emergency room operations and patient flow',
    category: 'Healthcare',
    stack: 'Power BI, DAX, Power Query',
    businessProblem:
      'Hospital operations teams needed clearer visibility into emergency room admission volume, wait-time distribution, patient satisfaction, and department referral load.',
    whatIBuilt:
      'An operational Power BI report modeling arrival patterns, wait durations, satisfaction scores, demographic cohorts, and inter-department referrals for shift-planning reviews.',
    dataModel:
      'Power Query–cleaned emergency visit data modeled in Power BI with DAX measures for admission volume, wait-time distribution, satisfaction scores, demographic cohorts, and department referral breakdowns.',
    insight:
      'Grouping visits by arrival window, department referral, and wait duration helps operations leads spot peak bottlenecks early and plan staffing around actual demand.',
    liveUrl:
      'https://app.powerbi.com/view?r=eyJrIjoiOWU3MjdlNmYtZDNlZC00Mzc0LWFlOWUtMTAwY2FjODgwYzUwIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
    screenshotAlt: 'Hospital ER Analytics Power BI dashboard preview',
  },
  {
    id: 'aqi-dashboard',
    title: 'AQI Index Geospatial Analysis',
    subtitle: 'Regional air quality tracking',
    category: 'Environment',
    stack: 'Power BI, Geospatial Mapping, DAX',
    businessProblem:
      'Raw air quality readings spread across regions and dates made it difficult to compare pollutant severity and track good, moderate, and hazardous air days over time.',
    whatIBuilt:
      'A geospatial Power BI report combining state-level map visuals, historical AQI trend lines, and category breakdowns separating good, moderate, and hazardous air days.',
    dataModel:
      'Regional air quality readings structured in Power BI by state and date with DAX measures categorizing good, moderate, and hazardous air days to drive both map visuals and historical trend lines.',
    insight:
      'Pairing the regional map with trend tracking highlights seasonal shifts and shows which areas experience recurring poor air quality rather than isolated spikes.',
    liveUrl:
      'https://app.powerbi.com/view?r=eyJrIjoiNDM3YTkyMWYtZGUwNy00MmUzLTliNTktNjQ1MDJjZTM0MjhkIiwidCI6IjI2ODBkMWVjLTc3YTAtNDAzNS05MzFkLTM2NTQ4NGI3MmVlZSIsImMiOjl9',
    screenshotAlt: 'AQI Index Geospatial Analysis Power BI dashboard preview',
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'freelance',
    role: 'Data Analyst & Power BI Developer',
    company: 'Freelance, Client Engagements',
    period: 'Jan 2024 – Present',
    location: 'Remote',
    bullets: [
      'Built an end-to-end Microsoft Fabric Medallion Lakehouse (Bronze/Silver/Gold Delta tables, 20/20 Spark jobs) processing 10,800 raw rows into 9,993 clean Star Schema records with 806 quarantined.',
      'Modeled Direct Lake semantic layer (sm_retail_gold) with 14 DAX measures, RLS (Region_East_Only), and a 2-page PBIP/PBIR dashboard (21 visuals, 0 validate errors) isolating -$135,364.00 in 30%+ discount losses.',
      'Published 4 interactive Power BI reports across retail sales ($2.30M / $286K profit), automotive margins (Rs 188M+ sales, 23.86% margin), hospital ER operations, and geospatial AQI analysis.',
    ],
  },
  {
    id: 'artistic-milliners',
    role: 'R&D Coordinator (Program & Reporting)',
    company: 'Artistic Milliners, AM4 Division',
    period: 'Mar 2026 – Sep 2026',
    location: 'Korangi Industrial Area',
    bullets: [
      'Inspected daily wash and fabric batch results and logged quality and shade-match data into structured Excel trackers for the Dyeing Department.',
      'Maintained dyeing recipe records (chemical ratios, wash cycles, and shade parameters) for reliable R&D historical reference.',
      'Compiled daily progress reports for Incharge, Deputy Manager, and Manager, and shared program status updates with internal teams and external merchants.',
    ],
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'dae',
    degree: 'Diploma of Associate Engineering (DAE)',
    institution: 'Memon Industrial & Technical Institute',
    details: '2023 – Present · Top 5% of cohort',
  },
  {
    id: 'matric',
    degree: 'Matriculation',
    institution: 'Iqra Foundation High School',
    details: 'Scored 800+ / 1100 marks',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Cloud & Data Engineering',
    items: [
      'Microsoft Fabric (OneLake, Lakehouse, Data Pipelines)',
      'Delta Lake & Medallion Architecture (Bronze/Silver/Gold)',
      'PySpark & Fabric REST API Deployment',
      'Direct Lake Semantic Models',
      'Microsoft Azure (Data Factory, ADLS Gen2, Azure SQL)',
    ],
  },
  {
    category: 'Power BI & Visualization',
    items: [
      'Power BI Desktop & Service',
      'DAX & Time Intelligence',
      'Star Schema Modeling',
      'Power Query (M)',
      'Drill-through & Bookmarks',
      'Row-Level Security (RLS)',
      'Git-backed .pbip / .pbir Reports',
      'Tableau & Looker Studio',
    ],
  },
  {
    category: 'Data & Programming',
    items: [
      'SQL',
      'Advanced Excel (Pivot Tables, XLOOKUP, Dynamic Arrays, Macros)',
      'Python (data cleaning & reporting scripts)',
      'Data Validation & Profiling',
    ],
  },
  {
    category: 'Reporting & Operations',
    items: [
      'Executive KPI Design',
      'MIS & Daily Program Reporting',
      'Stakeholder Requirements',
      'Git & GitHub',
    ],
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
