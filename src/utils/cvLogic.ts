import { CvDocument, EnrichmentAnswers } from '../types/cv';

export const LINKEDIN_HEADLINE_LIMIT = 220;

export interface PageFitAssessment {
  estimatedLines: number;
  maxRecommendedLines: number;
  status: 'optimal' | 'tight' | 'overflow-risk';
  label: string;
  wordCount: number;
}

/**
 * Estimates whether the current CV content fits comfortably on a single A4 page.
 */
export function assessOnePageFit(cv: CvDocument): PageFitAssessment {
  const wrapChars = 118;
  const estimateLines = (text: string): number =>
    Math.max(1, Math.ceil(text.trim().length / wrapChars));

  let lines = 4; // Header + contact + rule
  lines += 1.6 + estimateLines(cv.summary);

  const visibleSkills = cv.skills.filter((s) => s.visible);
  if (visibleSkills.length > 0) {
    lines += 1.6;
    for (const skill of visibleSkills) {
      lines += estimateLines(`${skill.category}: ${skill.items}`);
    }
  }

  const visibleExp = cv.experience.filter((e) => e.visible);
  if (visibleExp.length > 0) {
    lines += 1.6;
    for (const exp of visibleExp) {
      lines += 2.1;
      for (const bullet of exp.bullets) {
        lines += estimateLines(bullet);
      }
    }
  }

  const visibleProjects = cv.projects.filter((p) => p.visible);
  if (visibleProjects.length > 0) {
    lines += 1.6;
    for (const proj of visibleProjects) {
      lines += 1.1 + estimateLines(proj.description) + 0.9;
    }
  }

  const visibleCerts = cv.certifications.filter((c) => c.visible);
  if (visibleCerts.length > 0) {
    lines += 1.6 + visibleCerts.length * 1.05;
  }

  const visibleEdu = cv.education.filter((e) => e.visible);
  if (visibleEdu.length > 0) {
    lines += 1.6 + visibleEdu.length * 1.9;
  }

  if (cv.moreWorkText.trim()) {
    lines += 1.6 + estimateLines(cv.moreWorkText);
  }

  const textParts = [
    cv.summary,
    ...visibleSkills.map((s) => `${s.category} ${s.items}`),
    ...visibleExp.flatMap((e) => [e.role, e.company, ...e.bullets]),
    ...visibleProjects.flatMap((p) => [p.title, p.stack, p.description]),
    ...visibleCerts.map((c) => c.text),
    ...visibleEdu.map((e) => `${e.degree} ${e.institution} ${e.details}`),
  ];
  const wordCount = textParts
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const maxRecommendedLines = 82;
  const roundedLines = Math.round(lines);

  if (roundedLines <= 74) {
    return {
      estimatedLines: roundedLines,
      maxRecommendedLines,
      status: 'optimal',
      label: 'Fits 1 page cleanly',
      wordCount,
    };
  }
  if (roundedLines <= maxRecommendedLines) {
    return {
      estimatedLines: roundedLines,
      maxRecommendedLines,
      status: 'tight',
      label: 'Tight 1-page fit',
      wordCount,
    };
  }
  return {
    estimatedLines: roundedLines,
    maxRecommendedLines,
    status: 'overflow-risk',
    label: 'May spill to page 2 — hide 1 project or trim bullets',
    wordCount,
  };
}

/**
 * Checks LinkedIn headline character budget against LinkedIn's 220-character cap.
 */
export function evaluateHeadlineLength(headline: string): {
  length: number;
  remaining: number;
  isValid: boolean;
} {
  const length = headline.trim().length;
  return {
    length,
    remaining: LINKEDIN_HEADLINE_LIMIT - length,
    isValid: length > 0 && length <= LINKEDIN_HEADLINE_LIMIT,
  };
}

/**
 * Merges optional enrichment answers into a CV document cleanly without
 * duplicating text if applied multiple times.
 */
export function applyEnrichmentToCv(
  cv: CvDocument,
  answers: EnrichmentAnswers
): CvDocument {
  const next = structuredClone(cv);

  if (answers.chatbotRepoOrDemoUrl.trim()) {
    const cleanUrl = answers.chatbotRepoOrDemoUrl.trim();
    next.projects = next.projects.map((p) =>
      p.id === 'support-chatbot'
        ? {
            ...p,
            linkUrl: cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`,
            linkLabel: 'View Chatbot Demo / Repo',
          }
        : p
    );
  }

  if (answers.automationToolsExtra.trim()) {
    const extra = answers.automationToolsExtra.trim();
    next.skills = next.skills.map((s) => {
      if (s.id === 'automation' && !s.items.toLowerCase().includes(extra.toLowerCase())) {
        return {
          ...s,
          items: `${s.items}, ${extra}`,
        };
      }
      return s;
    });
  }

  if (answers.clientImpactMetric.trim()) {
    const metric = answers.clientImpactMetric.trim();
    next.experience = next.experience.map((exp) => {
      if (exp.id === 'freelance') {
        const filtered = exp.bullets.filter((b) => !b.startsWith('Measured Automation Impact:'));
        return {
          ...exp,
          bullets: [...filtered, `Measured Automation Impact: ${metric}`],
        };
      }
      return exp;
    });
  }

  if (answers.additionalProjectsNote.trim()) {
    const note = answers.additionalProjectsNote.trim();
    const existing = next.projects.find((p) => p.id === 'custom-automation-project');
    if (existing) {
      existing.description = note;
      existing.visible = true;
    } else {
      next.projects.splice(2, 0, {
        id: 'custom-automation-project',
        title: 'Custom AI Workflow & Script Automation',
        stack: 'Python, LLM APIs, OpenCode, Antigravity',
        description: note,
        linkLabel: 'View on GitHub',
        linkUrl: next.contact.githubUrl,
        visible: true,
      });
    }
  }

  return next;
}

export function applyPortfolioUrlToCv(
  cv: CvDocument,
  rawUrl: string
): CvDocument {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return cv;
  }
  const normalizedUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const displayHost = normalizedUrl
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');

  let chatbotDemoUrl = normalizedUrl;
  try {
    const parsed = new URL(normalizedUrl);
    parsed.searchParams.set('demo', 'chatbot');
    chatbotDemoUrl = parsed.toString();
  } catch {
    chatbotDemoUrl = normalizedUrl.includes('?')
      ? `${normalizedUrl}&demo=chatbot`
      : `${normalizedUrl.replace(/\/+$/, '')}/?demo=chatbot`;
  }

  const next = structuredClone(cv);
  next.contact.portfolioUrl = normalizedUrl;
  next.projects = next.projects.map((p) =>
    p.id === 'support-chatbot'
      ? {
          ...p,
          linkLabel: 'Launch Live Chatbot',
          linkUrl: chatbotDemoUrl,
        }
      : p
  );
  next.moreWorkText = `More projects, dashboards, and AI automation scripts are available on my Portfolio (${displayHost}) and GitHub: github.com/syedjasim-analytics`;
  return next;
}

export function buildPdfFilename(fullName: string): string {
  const sanitized = fullName
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, '_');
  return `${sanitized || 'Resume'}_CV_2026.pdf`;
}
