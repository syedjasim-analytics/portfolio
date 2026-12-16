import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO_PROJECTS } from '../data/portfolioData';
import {
  buildInquiryMailtoUrl,
  filterPortfolioProjects,
  validateContactInquiry,
} from './portfolioLogic';

test('filterPortfolioProjects returns all, ai-automation, and bi-analytics subsets accurately', () => {
  const all = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'all');
  const ai = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'ai-automation');
  const bi = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'bi-analytics');

  assert.equal(all.length, PORTFOLIO_PROJECTS.length);
  assert.equal(ai.length, 2);
  assert.equal(bi.length, 4);
  assert.ok(ai.every((p) => p.category === 'ai-automation'));
  assert.ok(bi.every((p) => p.category === 'bi-analytics'));
});

test('validateContactInquiry rejects empty/invalid inputs and accepts valid inquiry', () => {
  const invalid = validateContactInquiry({
    name: 'A',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactInquiry({
    name: 'Sarah Ahmed',
    email: 'sarah@company.com',
    subject: 'Website AI Chatbot Integration',
    message: 'We need an OpenAI + Claude customer support chatbot for our e-commerce site.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildInquiryMailtoUrl formats clean mailto link with recipient and encoded body', () => {
  const url = buildInquiryMailtoUrl('syedjasim101@gmail.com', {
    name: 'Ali',
    email: 'ali@example.com',
    subject: 'Power BI + AI Automation',
    message: 'Looking to automate daily reporting and dashboards.',
  });
  assert.ok(url.startsWith('mailto:syedjasim101@gmail.com?subject='));
  assert.ok(url.includes('Power%20BI'));
});
