import { PortfolioProject, ProjectCategory } from '../data/portfolioData';

export interface ContactInquiry {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactInquiry, string>>;
}

export function filterPortfolioProjects(
  projects: PortfolioProject[],
  category: ProjectCategory
): PortfolioProject[] {
  if (category === 'all') {
    return projects;
  }
  return projects.filter((p) => p.category === category);
}

export function validateContactInquiry(
  inquiry: ContactInquiry
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactInquiry, string>> = {};

  if (inquiry.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(inquiry.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (inquiry.subject.trim().length < 3) {
    errors.subject = 'Please specify a project type or topic.';
  }

  if (inquiry.message.trim().length < 10) {
    errors.message = 'Please include a short message (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildInquiryMailtoUrl(
  recipientEmail: string,
  inquiry: ContactInquiry
): string {
  const subject = encodeURIComponent(
    `[Portfolio Inquiry] ${inquiry.subject.trim()} — ${inquiry.name.trim()}`
  );
  const body = encodeURIComponent(
    `Name: ${inquiry.name.trim()}\nEmail: ${inquiry.email.trim()}\nTopic: ${inquiry.subject.trim()}\n\nMessage:\n${inquiry.message.trim()}`
  );
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}
