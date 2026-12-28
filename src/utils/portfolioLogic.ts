import { PortfolioProject, ProjectFilterCategory } from '../data/portfolioData';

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

export function filterProjectsByCategory(
  projects: PortfolioProject[],
  category: ProjectFilterCategory
): PortfolioProject[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function formatCounterValue(
  value: number,
  options: { decimals?: number; prefix?: string; suffix?: string } = {}
): string {
  const decimals = options.decimals ?? 0;
  const formatted =
    decimals > 0
      ? value.toFixed(decimals)
      : Math.round(value).toLocaleString('en-US');
  return `${options.prefix ?? ''}${formatted}${options.suffix ?? ''}`;
}

export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number
): number {
  const maxScroll = scrollHeight - innerHeight;
  if (maxScroll <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / maxScroll));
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
    errors.subject = 'Please specify a topic or role.';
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
