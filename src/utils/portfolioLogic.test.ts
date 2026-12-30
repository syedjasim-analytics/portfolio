import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PIPELINE_STEPS,
  PORTFOLIO_PROFILE,
  PORTFOLIO_PROJECTS,
  VERIFIED_KPI_COUNTERS,
} from '../data/portfolioData';
import {
  buildInquiryMailtoUrl,
  computeScrollProgress,
  filterProjectsByCategory,
  formatCounterValue,
  validateContactInquiry,
} from './portfolioLogic';

test('hero, badge, and about match exact user copy with zero Karachi mention', () => {
  assert.equal(PORTFOLIO_PROFILE.badge, 'Full-Time & Remote');
  assert.equal(
    PORTFOLIO_PROFILE.heroHeadline,
    'I find where businesses lose money, and show it on one screen.'
  );
  assert.equal(
    PORTFOLIO_PROFILE.heroBio,
    'Data Analyst and Power BI Developer. I build star schema models, DAX measures and executive dashboards that turn raw sales and operations data into clear decisions.'
  );
  assert.equal(PORTFOLIO_PROFILE.aboutParagraphs.length, 5);
  assert.equal(
    PORTFOLIO_PROFILE.aboutParagraphs[0],
    'Most reports show what happened. I build the ones that explain why.'
  );
  assert.equal(
    PORTFOLIO_PROFILE.aboutParagraphs[4],
    'Open to Data Analyst and BI Developer roles, on-site or remote.'
  );

  const combinedCopy = [
    PORTFOLIO_PROFILE.badge,
    PORTFOLIO_PROFILE.heroHeadline,
    PORTFOLIO_PROFILE.heroBio,
    ...PORTFOLIO_PROFILE.aboutParagraphs,
  ].join(' ');
  assert.equal(/karachi/i.test(combinedCopy), false);
});

test('pipeline steps and verified counters are accurate and complete', () => {
  assert.deepEqual(
    PIPELINE_STEPS.map((s) => s.label),
    ['Raw Data', 'Power Query', 'Star Schema', 'DAX', 'Dashboard']
  );
  assert.equal(VERIFIED_KPI_COUNTERS.length, 4);
  assert.equal(formatCounterValue(4), '4');
  assert.equal(formatCounterValue(9994), '9,994');
  assert.equal(
    formatCounterValue(2.3, { decimals: 2, prefix: '$', suffix: 'M' }),
    '$2.30M'
  );
  assert.equal(
    formatCounterValue(188, { prefix: 'Rs ', suffix: 'M+' }),
    'Rs 188M+'
  );
});

test('filterProjectsByCategory filters All, Data Engineering, Sales, Automotive, Healthcare, and Environment accurately', () => {
  assert.equal(filterProjectsByCategory(PORTFOLIO_PROJECTS, 'All').length, 5);
  assert.equal(
    filterProjectsByCategory(PORTFOLIO_PROJECTS, 'Data Engineering')[0].id,
    'fabric-medallion-retail'
  );
  assert.equal(filterProjectsByCategory(PORTFOLIO_PROJECTS, 'Sales')[0].id, 'global-sales-bi');
  assert.equal(filterProjectsByCategory(PORTFOLIO_PROJECTS, 'Automotive')[0].id, 'honda-bi');
  assert.equal(filterProjectsByCategory(PORTFOLIO_PROJECTS, 'Healthcare')[0].id, 'hospital-er');
  assert.equal(filterProjectsByCategory(PORTFOLIO_PROJECTS, 'Environment')[0].id, 'aqi-dashboard');

  assert.equal(/\baws\b/i.test(PORTFOLIO_PROFILE.currentlyLearning), false);

  for (const project of PORTFOLIO_PROJECTS) {
    assert.ok(
      project.liveUrl.startsWith('https://app.powerbi.com/view?r=') ||
        project.liveUrl.startsWith('https://github.com/')
    );
    assert.ok(project.businessProblem.trim().length > 20);
    assert.ok(project.dataModel.trim().length > 20);
    assert.ok(project.insight.trim().length > 20);
  }
  const fabric = PORTFOLIO_PROJECTS.find((p) => p.id === 'fabric-medallion-retail');
  assert.ok(fabric?.slides && fabric.slides.length === 7);
  for (const slide of fabric.slides) {
    const rel = slide.src.replace(/^\.\//, 'public/');
    assert.equal(fs.existsSync(rel), true, `Missing slide asset: ${rel}`);
  }
  assert.ok(fabric.deckPdfUrl);
  assert.equal(fs.existsSync(fabric.deckPdfUrl.replace(/^\.\//, 'public/')), true);
});

test('computeScrollProgress clamps cleanly between 0 and 1', () => {
  assert.equal(computeScrollProgress(0, 1000, 1000), 0);
  assert.equal(computeScrollProgress(-50, 2000, 800), 0);
  assert.equal(computeScrollProgress(600, 2000, 800), 0.5);
  assert.equal(computeScrollProgress(1800, 2000, 800), 1);
});

test('public/assets/aistudio remains deleted and portrait exists', () => {
  assert.equal(fs.existsSync('public/assets/aistudio'), false);
  assert.equal(fs.existsSync('public/images/jasim-ali-dslr-studio-suit_b2e27848.png'), true);
});

test('validateContactInquiry and buildInquiryMailtoUrl work accurately', () => {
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
    subject: 'Power BI Developer role',
    message: 'We are hiring a Data Analyst and Power BI Developer for our reporting team.',
  });
  assert.equal(valid.valid, true);

  const url = buildInquiryMailtoUrl('syedjasim76@gmail.com', {
    name: 'Ali',
    email: 'ali@example.com',
    subject: 'Power BI Dashboard',
    message: 'Looking to build an executive sales dashboard.',
  });
  assert.ok(url.startsWith('mailto:syedjasim76@gmail.com?subject='));
  assert.ok(url.includes('Power%20BI'));
});
