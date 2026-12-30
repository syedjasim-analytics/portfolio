import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  Send,
} from 'lucide-react';
import { CaseStudyModal } from './components/CaseStudyModal';
import { CvModalDrawer } from './components/CvModalDrawer';
import { InteractivePipeline } from './components/InteractivePipeline';
import { KpiCounters } from './components/KpiCounters';
import { PowerBiEmbedFrame } from './components/PowerBiEmbedFrame';
import { RevealOnScroll } from './components/RevealOnScroll';
import { buildInitialCvDocument } from './data/jasimData';
import {
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  PORTFOLIO_CERTIFICATIONS,
  PORTFOLIO_PROFILE,
  PORTFOLIO_PROJECTS,
  PROJECT_FILTERS,
  PortfolioProject,
  ProjectFilterCategory,
  SKILL_GROUPS,
} from './data/portfolioData';
import { exportCvToPdf } from './utils/pdfExport';
import {
  ContactInquiry,
  buildInquiryMailtoUrl,
  computeScrollProgress,
  filterProjectsByCategory,
  validateContactInquiry,
} from './utils/portfolioLogic';

type SectionId =
  | 'about'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'certificates'
  | 'contact';

const NAV_LINKS: Array<{ id: SectionId; href: string; label: string }> = [
  { id: 'about', href: '#about', label: 'About' },
  { id: 'projects', href: '#projects', label: 'Projects' },
  { id: 'experience', href: '#experience', label: 'Experience' },
  { id: 'skills', href: '#skills', label: 'Skills' },
  { id: 'certificates', href: '#certificates', label: 'Certificates' },
  { id: 'contact', href: '#contact', label: 'Contact' },
];

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('about');
  const [projectFilter, setProjectFilter] =
    useState<ProjectFilterCategory>('All');
  const [caseStudyState, setCaseStudyState] = useState<{
    project: PortfolioProject;
    initialTab: 'problem' | 'data-model' | 'insight' | 'live';
  } | null>(null);

  const [portraitFailed, setPortraitFailed] = useState(false);
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [pdfMessage, setPdfMessage] = useState<string | null>(null);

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

  // Scroll progress bar & back-to-top visibility
  useEffect(() => {
    const updateScroll = () => {
      const progress = computeScrollProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight
      );
      setScrollProgress(progress);
      setShowBackToTop(window.scrollY > 360);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // Scroll-spy for highlighted active section
  useEffect(() => {
    const updateActiveSection = () => {
      const sections = NAV_LINKS.map((link) =>
        document.getElementById(link.id)
      ).filter((el): el is HTMLElement => Boolean(el));
      if (sections.length === 0) return;

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveSection(sections[sections.length - 1].id as SectionId);
        return;
      }

      const probeY = 140;
      let current: SectionId = sections[0].id as SectionId;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= probeY) {
          current = section.id as SectionId;
        }
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(PORTFOLIO_PROJECTS, projectFilter),
    [projectFilter]
  );

  const handleDownloadCv = () => {
    const filename = exportCvToPdf(buildInitialCvDocument());
    setPdfMessage(`Downloaded ${filename}`);
    window.setTimeout(() => setPdfMessage(null), 3200);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
    } catch {
      // Clipboard may be unavailable
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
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
      `Email draft prepared for ${PORTFOLIO_PROFILE.email}. If your mail client did not open, copy the address above.`
    );
    window.location.href = mailtoUrl;
  };

  return (
    <div className="min-h-screen bg-[#111113] text-[#F4F4F5] text-[16px] leading-relaxed">
      {/* Top Navigation with Scroll Progress Bar */}
      <header className="sticky top-0 z-30 bg-[#111113]/95 border-b border-[#27272A]">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[2px] bg-[#27272A]"
        >
          <div
            className="h-full origin-left bg-[#F2B134] transition-transform duration-75"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>

        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-6">
          <a
            href="#top"
            className="text-[16px] font-semibold tracking-tight text-[#F4F4F5] whitespace-nowrap shrink-0"
          >
            {PORTFOLIO_PROFILE.name}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 text-[14px]"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => setActiveSection(link.id)}
                  className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    isActive
                      ? 'text-[#F2B134] border-[#F2B134] font-medium'
                      : 'text-[#A1A1AA] border-transparent hover:text-[#F4F4F5]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleDownloadCv}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-[14px] font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B134]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download CV</span>
          </button>
        </div>
      </header>

      <main id="top" className="max-w-[1000px] mx-auto px-5 sm:px-8">
        {pdfMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 px-4 py-3 bg-[#1A1A1F] border border-[#27272A] text-[15px] text-[#F4F4F5] rounded-md"
          >
            {pdfMessage}
          </div>
        )}

        {/* 1. Short Hero (Verbatim copy, no Karachi) */}
        <section className="py-14 sm:py-20 border-b border-[#27272A]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-8">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg overflow-hidden border border-[#27272A] bg-[#1A1A1F] shrink-0">
              {!portraitFailed ? (
                <img
                  src={PORTFOLIO_PROFILE.portraitUrl}
                  alt={PORTFOLIO_PROFILE.name}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="w-full h-full object-cover object-[50%_16%]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-semibold text-[#A1A1AA]">
                  MJA
                </div>
              )}
            </div>

            <div className="space-y-3 min-w-0">
              <p className="text-[14px] font-medium text-[#F2B134]">
                {PORTFOLIO_PROFILE.badge}
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F4F5] leading-tight text-balance">
                {PORTFOLIO_PROFILE.heroHeadline}
              </h1>
              <p className="text-[16px] text-[#D4D4D8] max-w-[65ch]">
                {PORTFOLIO_PROFILE.heroBio}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[15px] font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors whitespace-nowrap"
                >
                  <span>View projects</span>
                </a>
                <button
                  type="button"
                  onClick={() => setCvModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[15px] font-medium text-[#F4F4F5] bg-[#1A1A1F] border border-[#27272A] hover:border-[#F2B134] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Preview CV</span>
                </button>
                <a
                  href={PORTFOLIO_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[15px] text-[#A1A1AA] hover:text-[#F2B134] underline underline-offset-4 whitespace-nowrap"
                >
                  LinkedIn
                </a>
                <a
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[15px] text-[#A1A1AA] hover:text-[#F2B134] underline underline-offset-4 whitespace-nowrap"
                >
                  GitHub
                </a>
                <a
                  href={`mailto:${PORTFOLIO_PROFILE.email}`}
                  className="text-[15px] text-[#A1A1AA] hover:text-[#F2B134] underline underline-offset-4 whitespace-nowrap"
                >
                  Email
                </a>
              </div>
            </div>
          </div>

          {/* Verified Count-Up KPI Counters */}
          <div className="mt-12">
            <KpiCounters />
          </div>
        </section>

        {/* About & Interactive Analytics Pipeline */}
        <section
          id="about"
          className="scroll-mt-20 py-14 sm:py-16 border-b border-[#27272A]"
        >
          <RevealOnScroll className="space-y-12">
            <div className="space-y-4 max-w-[72ch]">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5]">
                About
              </h2>
              {PORTFOLIO_PROFILE.aboutParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-[16px] text-[#D4D4D8] leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-[#F4F4F5]">
                  How I build a report
                </h3>
                <p className="mt-1 text-[15px] text-[#A1A1AA]">
                  Select any step to see how raw data turns into a published Power BI dashboard.
                </p>
              </div>
              <InteractivePipeline />
            </div>
          </RevealOnScroll>
        </section>

        {/* 2. Fabric & Power BI Projects with Filters & Case Study Popup */}
        <section
          id="projects"
          className="scroll-mt-20 py-14 sm:py-16 border-b border-[#27272A]"
        >
          <RevealOnScroll>
            <div className="mb-8 space-y-5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5]">
                  Fabric &amp; Power BI Projects
                </h2>
                <p className="mt-2 text-[16px] text-[#A1A1AA]">
                  Filter by domain, open any project for the full case study, or explore live Power BI reports and GitHub repositories below.
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-2"
              >
                {PROJECT_FILTERS.map((category) => {
                  const isActive = projectFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setProjectFilter(category)}
                      className={`px-4 py-2 text-[14px] font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B134] ${
                        isActive
                          ? 'bg-[#F2B134] text-[#111113] border-[#F2B134]'
                          : 'bg-[#1A1A1F] text-[#A1A1AA] border-[#27272A] hover:border-[#F2B134] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-10" key={projectFilter}>
              {filteredProjects.map((project, index) => (
                <article
                  key={project.id}
                  className="filter-fade-in bg-[#1A1A1F] border border-[#27272A] rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="p-4 sm:p-5 pb-0">
                    <PowerBiEmbedFrame
                      title={project.title}
                      liveUrl={project.liveUrl}
                      screenshotUrl={project.screenshotUrl}
                      screenshotAlt={project.screenshotAlt}
                      repoSummary={project.repoSummary}
                      repoHighlights={project.repoHighlights}
                      slides={project.slides}
                      deckPdfUrl={project.deckPdfUrl}
                    />
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="space-y-1.5">
                      <p className="text-[14px] text-[#A1A1AA]">
                        0{index + 1}. {project.category}
                        <span aria-hidden="true" className="mx-2 opacity-60">
                          ·
                        </span>
                        {project.stack}
                      </p>
                      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                        <button
                          type="button"
                          onClick={() =>
                            setCaseStudyState({
                              project,
                              initialTab: 'problem',
                            })
                          }
                          className="text-left hover:text-[#F2B134] transition-colors cursor-pointer"
                        >
                          {project.title}
                        </button>
                      </h3>
                    </div>

                    <div className="space-y-4 max-w-[75ch]">
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#F4F4F5]">
                          Business problem
                        </h4>
                        <p className="mt-1 text-[16px] text-[#D4D4D8]">
                          {project.businessProblem}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#F4F4F5]">
                          What I built
                        </h4>
                        <p className="mt-1 text-[16px] text-[#D4D4D8]">
                          {project.whatIBuilt}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#F4F4F5]">
                          One insight
                        </h4>
                        <p className="mt-1 text-[16px] text-[#F4F4F5]">
                          {project.insight}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#27272A] flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={() =>
                          setCaseStudyState({ project, initialTab: 'problem' })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-medium text-[#F4F4F5] bg-[#111113] border border-[#27272A] hover:border-[#F2B134] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>View case study</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* 3. Experience (+ Education) */}
        <section
          id="experience"
          className="scroll-mt-20 py-14 sm:py-16 border-b border-[#27272A]"
        >
          <RevealOnScroll>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5] mb-8">
              Experience
            </h2>

            <div className="divide-y divide-[#27272A]">
              {EXPERIENCE_ITEMS.map((item) => (
                <article key={item.id} className="py-7 first:pt-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <h3 className="text-lg font-semibold text-[#F4F4F5]">
                        {item.role}
                      </h3>
                      <p className="text-[15px] text-[#A1A1AA]">
                        {item.company}
                        <span aria-hidden="true" className="mx-2 opacity-60">
                          ·
                        </span>
                        {item.location}
                      </p>
                    </div>
                    <p className="text-[15px] text-[#A1A1AA] tabular-nums whitespace-nowrap shrink-0">
                      {item.period}
                    </p>
                  </div>

                  <ul className="mt-4 space-y-2 text-[16px] text-[#D4D4D8] list-disc pl-5 max-w-[75ch]">
                    {item.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-[#27272A]">
              <h3 className="text-lg font-semibold text-[#F4F4F5] mb-4">
                Education
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {EDUCATION_ITEMS.map((edu) => (
                  <div key={edu.id}>
                    <p className="text-[16px] font-medium text-[#F4F4F5]">
                      {edu.degree}
                    </p>
                    <p className="text-[15px] text-[#A1A1AA]">
                      {edu.institution}
                    </p>
                    <p className="text-[15px] text-[#A1A1AA]">
                      {edu.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* 4. Skills */}
        <section
          id="skills"
          className="scroll-mt-20 py-14 sm:py-16 border-b border-[#27272A]"
        >
          <RevealOnScroll>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5] mb-8">
              Skills
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {SKILL_GROUPS.map((group) => (
                <div key={group.category} className="space-y-3">
                  <h3 className="text-[16px] font-semibold text-[#F4F4F5]">
                    {group.category}
                  </h3>
                  <ul className="space-y-1.5 text-[16px] text-[#D4D4D8]">
                    {group.items.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="mt-8 text-[15px] text-[#A1A1AA]">
              {PORTFOLIO_PROFILE.currentlyLearning}
            </p>
          </RevealOnScroll>
        </section>

        {/* 5. Certificates */}
        <section
          id="certificates"
          className="scroll-mt-20 py-14 sm:py-16 border-b border-[#27272A]"
        >
          <RevealOnScroll>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5] mb-6">
              Certificates
            </h2>

            <div className="divide-y divide-[#27272A] border-t border-b border-[#27272A]">
              {PORTFOLIO_CERTIFICATIONS.map((cert) => (
                <a
                  key={cert.id}
                  href={cert.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-4 py-5 transition-colors"
                >
                  <div>
                    <h3 className="text-[17px] font-medium text-[#F4F4F5] group-hover:text-[#F2B134]">
                      {cert.title}
                    </h3>
                    <p className="text-[15px] text-[#A1A1AA]">
                      {cert.issuer}
                      <span aria-hidden="true" className="mx-2 opacity-60">
                        ·
                      </span>
                      {cert.date}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="w-5 h-5 text-[#A1A1AA] group-hover:text-[#F2B134] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* 6. Contact */}
        <section id="contact" className="scroll-mt-20 py-14 sm:py-16">
          <RevealOnScroll>
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5]">
                Contact
              </h2>
              <p className="mt-2 text-[16px] text-[#A1A1AA] max-w-[65ch]">
                Open to Data Analyst and BI Developer roles, on-site or remote. Reach out directly by email or phone, or send a message below.
              </p>
            </div>

            <div className="bg-[#1A1A1F] border border-[#27272A] rounded-lg p-6 sm:p-8 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-[#27272A] text-[15px]">
                <div>
                  <p className="text-[#A1A1AA]">Email</p>
                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.email}`}
                    className="mt-1 inline-block font-medium text-[#F4F4F5] hover:text-[#F2B134] break-all"
                  >
                    {PORTFOLIO_PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[#A1A1AA] hover:text-[#F2B134] cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check
                          className="w-4 h-4 text-[#F2B134]"
                          aria-hidden="true"
                        />
                        <span className="text-[#F2B134]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy address</span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <p className="text-[#A1A1AA]">Phone / WhatsApp</p>
                  <a
                    href={PORTFOLIO_PROFILE.phoneHref}
                    className="mt-1 inline-block font-medium text-[#F4F4F5] hover:text-[#F2B134] tabular-nums"
                  >
                    {PORTFOLIO_PROFILE.phone}
                  </a>
                </div>

                <div>
                  <p className="text-[#A1A1AA]">Profiles</p>
                  <div className="mt-1 flex items-center gap-4">
                    <a
                      href={PORTFOLIO_PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#F2B134] hover:underline underline-offset-4"
                    >
                      LinkedIn
                    </a>
                    <a
                      href={PORTFOLIO_PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#F2B134] hover:underline underline-offset-4"
                    >
                      GitHub
                    </a>
                  </div>
                </div>
              </div>

              <form onSubmit={handleInquirySubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[15px] font-medium text-[#F4F4F5] mb-1.5"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={inquiry.name}
                      onChange={(e) =>
                        setInquiry((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g. Ayesha Khan"
                      className="w-full px-3.5 py-2.5 text-[16px] bg-[#111113] border border-[#27272A] rounded-md text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-[#F2B134]"
                    />
                    {formErrors.name && (
                      <p className="mt-1 text-[14px] text-[#FCA5A5]">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[15px] font-medium text-[#F4F4F5] mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={inquiry.email}
                      onChange={(e) =>
                        setInquiry((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 text-[16px] bg-[#111113] border border-[#27272A] rounded-md text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-[#F2B134]"
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-[14px] text-[#FCA5A5]">
                        {formErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-[15px] font-medium text-[#F4F4F5] mb-1.5"
                  >
                    Topic or role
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
                    placeholder="e.g. Power BI Developer role, Dashboard project"
                    className="w-full px-3.5 py-2.5 text-[16px] bg-[#111113] border border-[#27272A] rounded-md text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-[#F2B134]"
                  />
                  {formErrors.subject && (
                    <p className="mt-1 text-[14px] text-[#FCA5A5]">
                      {formErrors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[15px] font-medium text-[#F4F4F5] mb-1.5"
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
                    placeholder="Share a quick summary of the role or reporting requirement."
                    className="w-full px-3.5 py-2.5 text-[16px] bg-[#111113] border border-[#27272A] rounded-md text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-[#F2B134]"
                  />
                  {formErrors.message && (
                    <p className="mt-1 text-[14px] text-[#FCA5A5]">
                      {formErrors.message}
                    </p>
                  )}
                </div>

                {inquiryStatus && (
                  <p
                    role="status"
                    className="text-[15px] text-[#F4F4F5] bg-[#111113] border border-[#27272A] rounded-md px-4 py-3"
                  >
                    {inquiryStatus}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.email}`}
                    className="inline-flex items-center gap-1.5 text-[15px] text-[#A1A1AA] hover:text-[#F2B134]"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Open email client directly</span>
                  </a>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-[15px] font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Send message</span>
                  </button>
                </div>
              </form>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      <footer className="border-t border-[#27272A] mt-4">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-[#A1A1AA]">
          <p>© 2026 {PORTFOLIO_PROFILE.name}</p>
          <div className="flex items-center gap-5">
            <a
              href={`mailto:${PORTFOLIO_PROFILE.email}`}
              className="hover:text-[#F2B134]"
            >
              {PORTFOLIO_PROFILE.email}
            </a>
            <a
              href={PORTFOLIO_PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F2B134]"
            >
              LinkedIn
            </a>
            <a
              href={PORTFOLIO_PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F2B134]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      {showBackToTop && (
        <button
          type="button"
          onClick={handleBackToTop}
          aria-label="Back to top"
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#1A1A1F] border border-[#27272A] text-[#F4F4F5] hover:border-[#F2B134] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B134]"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
        </button>
      )}

      <CaseStudyModal
        project={caseStudyState?.project ?? null}
        initialTab={caseStudyState?.initialTab ?? 'problem'}
        onClose={() => setCaseStudyState(null)}
      />
      <CvModalDrawer open={cvModalOpen} onClose={() => setCvModalOpen(false)} />
    </div>
  );
}
