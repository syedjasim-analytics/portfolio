export interface SkillRow {
  id: string;
  category: string;
  items: string;
  visible: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: string[];
  visible: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  stack: string;
  description: string;
  linkLabel: string;
  linkUrl: string;
  visible: boolean;
}

export interface CertificationItem {
  id: string;
  text: string;
  url?: string;
  visible: boolean;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  details: string;
  visible: boolean;
}

export interface CvContact {
  phone: string;
  email: string;
  portfolioLabel: string;
  portfolioUrl: string;
  linkedinLabel: string;
  linkedinUrl: string;
  githubLabel: string;
  githubUrl: string;
  location: string;
}

export interface CvDocument {
  fullName: string;
  roleTitle: string;
  contact: CvContact;
  summary: string;
  skills: SkillRow[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  education: EducationItem[];
  moreWorkText: string;
  moreWorkUrl: string;
}

export interface LinkedInHeadlineOption {
  id: string;
  target: string;
  text: string;
}

export interface LinkedInKit {
  headlines: LinkedInHeadlineOption[];
  aboutBio: string;
  bannerTitle: string;
  bannerSubtitle: string;
  featuredTips: string[];
  topSkills: string[];
}

export interface EnrichmentAnswers {
  chatbotRepoOrDemoUrl: string;
  automationToolsExtra: string;
  clientImpactMetric: string;
  workPreference: string;
  additionalProjectsNote: string;
}
