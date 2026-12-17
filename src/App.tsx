import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Download,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { CvModalDrawer } from './components/CvModalDrawer';
import { OutreachStudio } from './components/OutreachStudio';
import { PortfolioProjectCard } from './components/PortfolioProjectCard';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { SupportChatbotModal } from './components/SupportChatbotModal';
import { buildInitialCvDocument } from './data/jasimData';
import {
  CAPABILITY_PILLARS,
  PORTFOLIO_CERTIFICATIONS,
  PORTFOLIO_PROFILE,
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  ProjectCategory,
} from './data/portfolioData';
import { applyPortfolioUrlToCv } from './utils/cvLogic';
import { exportCvToPdf } from './utils/pdfExport';
import {
  ContactInquiry,
  buildInquiryMailtoUrl,
  filterPortfolioProjects,
  validateContactInquiry,
} from './utils/portfolioLogic';

type SectionId =
  | 'about'
  | 'experience'
  | 'projects'
  | 'credentials'
  | 'contact';

const NAV_SECTIONS: Array<{ id: SectionId; num: string; label: string }> = [
  { id: 'about', num: '01', label: 'About' },
  { id: 'experience', num: '02', label: 'Experience' },
  { id: 'projects', num: '03', label: 'Projects' },
  { id: 'credentials', num: '04', label: 'Credentials' },
  { id: 'contact', num: '05', label: 'Contact' },
];

export default function App() {
  const [roleIdx, setRoleIdx] = useState(0);
  const [activeSection, setActiveSection] = useState<SectionId>('about');
  const [mousePos, setMousePos] = useState({ x: 640, y: 260 });
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);
  const [chatbotDemoOpen, setChatbotDemoOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('demo') === 'chatbot';
  });
  const [outreachStudioOpen, setOutreachStudioOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('studio') === 'outreach';
  });
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [cvPortfolioUrl, setCvPortfolioUrl] = useState(
    PORTFOLIO_PROFILE.portfolioUrl
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [pdfMessage, setPdfMessage] = useState<string | null>(null);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const [inquiry, setInquiry] = useState<ContactInquiry>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof ContactInquiry, string>>
  >({});
  const [inquiryStatus, setInquiryStatus] = useState<string | null>(null);

  // Rotating role title
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % PORTFOLIO_PROFILE.rotatingRoles.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  // Scroll-spy for sticky left rail navigation
  useEffect(() => {
    const elements = NAV_SECTIONS.map((s) =>
      document.getElementById(s.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filteredProjects = useMemo(
    () => filterPortfolioProjects(PORTFOLIO_PROJECTS, filter),
    [filter]
  );

  const cvDocument = useMemo(
    () => applyPortfolioUrlToCv(buildInitialCvDocument(), cvPortfolioUrl),
    [cvPortfolioUrl]
  );

  const handleDownloadCv = () => {
    const filename = exportCvToPdf(cvDocument);
    setPdfMessage(`Downloaded ${filename}`);
    setTimeout(() => setPdfMessage(null), 3200);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
    } catch {
      // Clipboard fallback ignored in restricted frames
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactInquiry(inquiry);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      setInquiryStatus(null);
      return;
    }

    setFormErrors({});
    const mailtoUrl = buildInquiryMailtoUrl(PORTFOLIO_PROFILE.email, inquiry);
    setInquiryStatus(
      `Ready to send to ${PORTFOLIO_PROFILE.email}. If your email client did not open automatically, use the direct email link alongside this form.`
    );
    window.location.href = mailtoUrl;
  };

  const handleExitOutreachStudio = () => {
    setOutreachStudioOpen(false);
    if (typeof window !== 'undefined') {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('studio');
      window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}`);
    }
  };

  if (outreachStudioOpen) {
    return <OutreachStudio onExit={handleExitOutreachStudio} />;
  }

  return (
    <div
      onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
      className="relative min-h-screen bg-[#0F172A] text-slate-300"
    >
      {/* Subtle Indigo Ambient Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300 hidden lg:block"
        style={{
          background: `radial-gradient(650px at ${mousePos.x}px ${mousePos.y}px, rgba(29, 78, 216, 0.14), transparent 80%)`,
        }}
      />

      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#about"
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            {PORTFOLIO_PROFILE.brand}
          </a>

          <nav
            aria-label="Portfolio navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            {NAV_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveSection(item.id)}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-teal-300 ${
                  activeSection === item.id ? 'text-teal-300' : ''
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadCv}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download CV</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-20 max-w-[1200px] mx-auto px-4 sm:px-6">
        {pdfMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 px-4 py-2.5 bg-teal-950/60 border border-teal-500/40 text-teal-200 text-sm font-medium rounded-lg"
          >
            {pdfMessage}
          </div>
        )}

        {/* Brittany Chiang-Inspired Sticky Split-Column Editorial Layout */}
        <div className="lg:flex lg:justify-between lg:gap-12">
          {/* LEFT STICKY IDENTITY & NAVIGATION RAIL */}
          <aside className="pt-8 pb-6 lg:py-8 lg:w-[43%] lg:sticky lg:top-[61px] lg:self-start lg:h-[calc(100vh-61px)] lg:flex lg:flex-col lg:justify-between">
            <div className="space-y-4 animate-fade-up">
              {/* Compact Editorial Author Lockup */}
              <div className="flex items-center gap-3.5">
                {!portraitFailed ? (
                  <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-teal-300/40 bg-slate-800 shrink-0">
                    <img
                      src={PORTFOLIO_PROFILE.portraitUrl}
                      alt="Muhammad Jasim Ali"
                      onError={() => setPortraitFailed(true)}
                      className="w-full h-full object-cover object-[50%_15%] scale-[1.15] contrast-[1.03] saturate-[0.92] hover:saturate-100 transition-all duration-300"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-full bg-slate-800 ring-2 ring-teal-300/40 flex items-center justify-center font-display font-bold text-teal-300 shrink-0">
                    MJA
                  </div>
                )}
                <div>
                  <p className="text-xs font-mono text-teal-300 tracking-wide">
                    {PORTFOLIO_PROFILE.kicker}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {PORTFOLIO_PROFILE.email}
                  </p>
                </div>
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-[42px] font-bold tracking-tight text-slate-100 leading-[1.06] text-balance">
                  Muhammad Jasim Ali
                </h1>
                <p
                  aria-live="polite"
                  className="mt-2 font-display text-lg font-medium text-teal-300 tracking-tight transition-opacity duration-300"
                >
                  {PORTFOLIO_PROFILE.rotatingRoles[roleIdx]}
                </p>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-md">
                  {PORTFOLIO_PROFILE.heroLead}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Explore Work</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setCvModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap"
                >
                  <FileText className="w-4 h-4 text-teal-300" aria-hidden="true" />
                  <span>View 1-Page CV</span>
                </button>
              </div>

              {/* Desktop Interactive Scroll-Spy Rail */}
              <nav
                aria-label="Section index"
                className="hidden lg:block pt-2"
              >
                <ul className="space-y-1.5">
                  {NAV_SECTIONS.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={() => setActiveSection(item.id)}
                          className="group inline-flex items-center gap-3 py-0.5"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-px transition-all duration-200 ${
                              isActive
                                ? 'w-14 bg-teal-300'
                                : 'w-7 bg-slate-600 group-hover:w-12 group-hover:bg-slate-300'
                            }`}
                          />
                          <span
                            className={`text-xs font-mono tracking-widest uppercase transition-colors ${
                              isActive
                                ? 'text-slate-100 font-semibold'
                                : 'text-slate-500 group-hover:text-slate-200'
                            }`}
                          >
                            {item.num} · {item.label}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            {/* Bottom Rail Proof Strip & Social Links */}
            <div className="mt-6 lg:mt-4 pt-4 border-t border-slate-800/80 space-y-3.5 animate-fade-up-delay-1">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
                {PORTFOLIO_PROFILE.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display text-base sm:text-lg font-bold text-slate-100 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-xs text-slate-400">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-slate-400">
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub profile"
                  className="p-2 -ml-2 hover:text-teal-300 transition-colors"
                >
                  <Github className="w-5 h-5" aria-hidden="true" />
                </a>
                <a
                  href={PORTFOLIO_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                  className="p-2 hover:text-teal-300 transition-colors"
                >
                  <Linkedin className="w-5 h-5" aria-hidden="true" />
                </a>
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.email}`}
                  aria-label="Send email"
                  className="p-2 hover:text-teal-300 transition-colors"
                >
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </a>
                <a
                  href={PORTFOLIO_PROFILE.phoneHref}
                  aria-label="Call or WhatsApp"
                  className="p-2 hover:text-teal-300 transition-colors"
                >
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ml-auto inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-teal-300 transition-colors"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                      <span className="text-teal-300">Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT SCROLLABLE EDITORIAL STREAM */}
          <main className="py-8 lg:py-16 lg:w-[57%] space-y-24">
            {/* 01. About & Core Stack */}
            <section id="about" className="scroll-mt-24 space-y-8">
              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-widest text-teal-300">
                  01. About &amp; Approach
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                  Data Precision Meets Practical Generative AI
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                <p>{PORTFOLIO_PROFILE.aboutLead}</p>
                <p className="text-slate-400">{PORTFOLIO_PROFILE.aboutSecondary}</p>
              </div>

              {/* Clean Hairline Capability Ledger (No Boxed Clones) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7 pt-2">
                {CAPABILITY_PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="border-t border-slate-800/90 pt-4 space-y-2.5"
                  >
                    <h3 className="font-display text-sm font-semibold text-slate-100">
                      {pillar.index}. {pillar.title}
                    </h3>
                    <p className="text-xs font-mono text-teal-300">
                      {pillar.subtitle}
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-400 leading-relaxed">
                      {pillar.items.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-slate-600">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* 02. Experience & Education */}
            <section id="experience" className="scroll-mt-24 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-teal-300">
                    02. Experience
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                    Career &amp; Track Record
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCvModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-teal-300 hover:text-teal-200 transition-colors whitespace-nowrap"
                >
                  <span>Inspect 1-Page CV</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="group/list space-y-4">
                <article className="group grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5 p-4 sm:-mx-4 rounded-xl transition-all duration-200 hover:bg-slate-800/45 hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.12)] lg:group-hover/list:opacity-55 lg:hover:!opacity-100">
                  <header className="sm:col-span-3 pt-0.5 text-xs font-mono uppercase tracking-wide text-slate-400 tabular-nums">
                    Jan 2024 — Present
                  </header>
                  <div className="sm:col-span-9 space-y-2.5">
                    <h3 className="font-display text-base font-semibold text-slate-100 group-hover:text-teal-300 transition-colors">
                      Data &amp; AI Automation Specialist · Freelance
                    </h3>
                    <p className="text-xs text-slate-400">
                      Client Engagements · Karachi, Pakistan
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-400 leading-relaxed">
                      <li>
                        — Engineered direct multi-model LLM API integrations
                        (OpenAI, Claude, Gemini) and custom website customer
                        support chatbots.
                      </li>
                      <li>
                        — Built end-to-end AI workflow automations using
                        OpenCode, Antigravity, and Python scripts for social
                        media reply management and daily KPI reporting.
                      </li>
                      <li>
                        — Delivered 10+ Power BI solutions across retail, HR,
                        finance, and operations on 50,000+ record datasets,
                        cutting manual reporting effort by 60–70%.
                      </li>
                    </ul>
                    <p className="pt-1 text-xs font-mono text-slate-500">
                      OpenAI · Claude · Gemini · OpenCode · Antigravity · Python · Power BI
                    </p>
                  </div>
                </article>

                <article className="group grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5 p-4 sm:-mx-4 rounded-xl transition-all duration-200 hover:bg-slate-800/45 hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.12)] lg:group-hover/list:opacity-55 lg:hover:!opacity-100">
                  <header className="sm:col-span-3 pt-0.5 text-xs font-mono uppercase tracking-wide text-slate-400 tabular-nums">
                    Mar — Sep 2026
                  </header>
                  <div className="sm:col-span-9 space-y-2.5">
                    <h3 className="font-display text-base font-semibold text-slate-100 group-hover:text-teal-300 transition-colors">
                      R&amp;D Coordinator (Program &amp; Reporting) · Artistic Milliners
                    </h3>
                    <p className="text-xs text-slate-400">
                      AM4 Division · Korangi Industrial Area, Karachi
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-400 leading-relaxed">
                      <li>
                        — Inspected daily wash and fabric batch results,
                        logging quality and shade-match data into structured
                        Excel trackers for the Dyeing Department.
                      </li>
                      <li>
                        — Maintained dyeing recipe records (chemical ratios,
                        wash cycles, shade parameters) for historical R&amp;D
                        reference.
                      </li>
                      <li>
                        — Generated daily progress summary reports for
                        management and communicated status updates to internal
                        teams and external merchants.
                      </li>
                    </ul>
                    <p className="pt-1 text-xs font-mono text-slate-500">
                      Advanced Excel · Program Reporting · R&amp;D Tracking · Data Validation
                    </p>
                  </div>
                </article>
              </div>

              {/* Education Ledger */}
              <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="font-mono text-xs text-teal-300 tabular-nums">
                    2023 – Present · Top 5% of cohort
                  </p>
                  <h3 className="mt-1 font-display text-sm font-semibold text-slate-100">
                    Diploma of Associate Engineering (DAE)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Memon Industrial &amp; Technical Institute, Karachi
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xs text-teal-300 tabular-nums">
                    Scored 800+ / 1100 marks
                  </p>
                  <h3 className="mt-1 font-display text-sm font-semibold text-slate-100">
                    Matriculation
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Iqra Foundation High School, Karachi
                  </p>
                </div>
              </div>
            </section>

            {/* 03. Selected Projects */}
            <section id="projects" className="scroll-mt-24 space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-teal-300">
                    03. Selected Work
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                    AI Systems &amp; Live Dashboards
                  </h2>
                </div>

                {/* Interactive Category Filter */}
                <div
                  role="group"
                  aria-label="Filter projects by category"
                  className="flex items-center gap-1 p-1 bg-slate-900/90 border border-slate-800 rounded-lg w-fit"
                >
                  {(
                    [
                      { key: 'all', label: 'All Projects' },
                      { key: 'ai-automation', label: 'AI & Automation' },
                      { key: 'bi-analytics', label: 'BI & Analytics' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        filter === tab.key
                          ? 'bg-teal-300 text-slate-950'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="group/list space-y-4">
                {filteredProjects.map((project) => (
                  <PortfolioProjectCard
                    key={project.id}
                    project={project}
                    onInspect={setSelectedProject}
                    onLaunchDemo={() => setChatbotDemoOpen(true)}
                  />
                ))}
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-400">
                  More repositories including{' '}
                  <span className="text-slate-200 font-medium">
                    HR Attrition Executive Summary
                  </span>
                  ,{' '}
                  <span className="text-slate-200 font-medium">
                    Coffee Shop Sales Dashboard
                  </span>
                  , and Python automation scripts.
                </p>
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-teal-300 hover:text-teal-200 whitespace-nowrap shrink-0"
                >
                  <span>Browse Full Archive</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </section>

            {/* 04. Verified Credentials */}
            <section id="credentials" className="scroll-mt-24 space-y-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-teal-300">
                  04. Credentials
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                  Verified Certifications
                </h2>
              </div>

              <div className="group/list space-y-2">
                {PORTFOLIO_CERTIFICATIONS.map((cert) => (
                  <a
                    key={cert.id}
                    href={cert.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-4 p-4 sm:-mx-4 rounded-xl transition-all duration-200 hover:bg-slate-800/45 hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.12)] lg:group-hover/list:opacity-55 lg:hover:!opacity-100"
                  >
                    <div>
                      <p className="font-mono text-xs text-teal-300 tabular-nums">
                        {cert.issuer} · {cert.date}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-100 group-hover:text-teal-300 transition-colors">
                        {cert.title}
                      </h3>
                    </div>
                    <ArrowUpRight
                      className="w-5 h-5 text-slate-500 group-hover:text-teal-300 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </section>

            {/* 05. Contact & Inquiry */}
            <section id="contact" className="scroll-mt-24 space-y-7 pb-8">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-teal-300">
                  05. Get In Touch
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                  Let&apos;s Build Your Next AI Workflow or Dashboard
                </h2>
                <p className="mt-2 text-sm text-slate-400 max-w-xl">
                  Available for full-time Data &amp; AI Automation roles, custom
                  LLM chatbot builds, and Power BI consulting.
                </p>
              </div>

              <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
                {/* Direct Contact Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-slate-800/90 text-xs">
                  <div className="space-y-1">
                    <p className="text-slate-400">Direct Email</p>
                    <a
                      href={`mailto:${PORTFOLIO_PROFILE.email}`}
                      className="inline-block font-semibold text-slate-100 hover:text-teal-300 break-all"
                    >
                      {PORTFOLIO_PROFILE.email}
                    </a>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-400">Phone / WhatsApp</p>
                    <a
                      href={PORTFOLIO_PROFILE.phoneHref}
                      className="inline-block font-semibold text-slate-100 hover:text-teal-300 tabular-nums"
                    >
                      {PORTFOLIO_PROFILE.phone}
                    </a>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-400">Location</p>
                    <p className="font-semibold text-slate-100 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                      <span>{PORTFOLIO_PROFILE.location}</span>
                    </p>
                  </div>
                </div>

                {/* Validated Inquiry Form */}
                <form
                  onSubmit={handleInquirySubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={inquiry.name}
                        onChange={(e) =>
                          setInquiry((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="e.g. Hamza Khan"
                        className="w-full px-3.5 py-2 text-sm bg-[#0F172A] border border-slate-700/90 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-300/40 focus:border-teal-300"
                      />
                      {formErrors.name && (
                        <p className="mt-1 text-xs text-rose-400">
                          {formErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={inquiry.email}
                        onChange={(e) =>
                          setInquiry((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        placeholder="you@company.com"
                        className="w-full px-3.5 py-2 text-sm bg-[#0F172A] border border-slate-700/90 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-300/40 focus:border-teal-300"
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs text-rose-400">
                          {formErrors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Topic / Project Type
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={inquiry.subject}
                      onChange={(e) =>
                        setInquiry((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      placeholder="e.g. AI Customer Support Chatbot, Power BI Dashboard, Full-Time Role"
                      className="w-full px-3.5 py-2 text-sm bg-[#0F172A] border border-slate-700/90 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-300/40 focus:border-teal-300"
                    />
                    {formErrors.subject && (
                      <p className="mt-1 text-xs text-rose-400">
                        {formErrors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={inquiry.message}
                      onChange={(e) =>
                        setInquiry((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }))
                      }
                      placeholder="Share a quick summary of your workflow, chatbot, or analytics requirements..."
                      className="w-full px-3.5 py-2 text-sm bg-[#0F172A] border border-slate-700/90 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-300/40 focus:border-teal-300"
                    />
                    {formErrors.message && (
                      <p className="mt-1 text-xs text-rose-400">
                        {formErrors.message}
                      </p>
                    )}
                  </div>

                  {inquiryStatus && (
                    <p
                      role="status"
                      className="text-xs text-teal-200 bg-teal-950/60 border border-teal-500/40 rounded-lg px-3.5 py-2.5"
                    >
                      {inquiryStatus}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-teal-300 transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                          <span className="text-teal-300">Copied {PORTFOLIO_PROFILE.email}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy {PORTFOLIO_PROFILE.email}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Send Email Inquiry</span>
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {/* Quiet Editorial Footer inside Right Column */}
            <footer className="border-t border-slate-800/80 pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <p>© 2026 Muhammad Jasim Ali. All rights reserved.</p>
              <div className="flex items-center gap-5">
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.email}`}
                  className="hover:text-teal-300 transition-colors"
                >
                  {PORTFOLIO_PROFILE.email}
                </a>
                <a
                  href={PORTFOLIO_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-teal-300 transition-colors"
                >
                  LinkedIn
                </a>
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-teal-300 transition-colors"
                >
                  GitHub
                </a>
              </div>
            </footer>
          </main>
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onLaunchDemo={() => setChatbotDemoOpen(true)}
      />
      <SupportChatbotModal
        open={chatbotDemoOpen}
        onClose={() => setChatbotDemoOpen(false)}
      />
      <CvModalDrawer
        open={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
        cvPortfolioUrl={cvPortfolioUrl}
        onChangeCvPortfolioUrl={setCvPortfolioUrl}
      />

      {/* Floating Website AI Support Chatbot Launcher */}
      {!chatbotDemoOpen && !cvModalOpen && !selectedProject && (
        <button
          type="button"
          onClick={() => setChatbotDemoOpen(true)}
          aria-label="Open AI Support Chatbot Demo"
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-teal-300 hover:bg-teal-200 text-slate-950 font-semibold text-xs sm:text-sm shadow-[0_12px_32px_rgba(15,23,42,0.55)] ring-1 ring-teal-200/60 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
        >
          <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>AI Support Chat</span>
        </button>
      )}
    </div>
  );
}
