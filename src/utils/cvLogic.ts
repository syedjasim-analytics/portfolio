import { CvDocument } from '../types/cv';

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

  let lines = 4;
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
    label: 'May spill to page 2',
    wordCount,
  };
}

export function buildPdfFilename(fullName: string): string {
  const sanitized = fullName
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, '_');
  return `${sanitized || 'Resume'}_CV.pdf`;
}
