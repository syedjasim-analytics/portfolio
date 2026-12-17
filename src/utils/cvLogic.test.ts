import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LINKEDIN_KIT, buildInitialCvDocument } from '../data/jasimData';
import {
  LINKEDIN_HEADLINE_LIMIT,
  applyEnrichmentToCv,
  applyPortfolioUrlToCv,
  assessOnePageFit,
  buildPdfFilename,
  evaluateHeadlineLength,
} from './cvLogic';
import { buildCvPdfDoc } from './pdfExport';

test('single CV document uses Data & AI Automation Specialist and all extracted real links', () => {
  const cv = buildInitialCvDocument();
  assert.equal(cv.fullName, 'MUHAMMAD JASIM ALI');
  assert.equal(cv.roleTitle, 'DATA & AI AUTOMATION SPECIALIST');
  assert.equal(cv.contact.portfolioUrl, 'https://syedjasim-analytics.github.io/portfolio/');
  assert.equal(cv.contact.linkedinUrl, 'https://www.linkedin.com/in/syed-jasim-ali/');
  assert.equal(cv.contact.githubUrl, 'https://github.com/syedjasim-analytics');

  const aqi = cv.projects.find((p) => p.id === 'aqi-dashboard');
  const er = cv.projects.find((p) => p.id === 'hospital-er');
  const honda = cv.projects.find((p) => p.id === 'honda-bi');
  const housing = cv.projects.find((p) => p.id === 'housing-report');

  assert.ok(aqi?.linkUrl.startsWith('https://app.powerbi.com/view?r='));
  assert.ok(er?.linkUrl.startsWith('https://app.powerbi.com/view?r='));
  assert.ok(honda?.linkUrl.startsWith('https://app.powerbi.com/view?r='));
  assert.ok(housing?.linkUrl.startsWith('https://docs.google.com/spreadsheets/'));

  assert.equal(
    cv.certifications[0].url,
    'https://drive.google.com/file/d/1Xg8q9CZVw6htXBmL7hjwp8da2jJXpayT/view?usp=sharing'
  );
  assert.equal(
    cv.certifications[1].url,
    'https://exam.skillcourse.in/student/view_certificate?uid=SC-DFDAF2E0B7'
  );
});

test('all LinkedIn headlines fit within 220-character LinkedIn limit', () => {
  for (const option of INITIAL_LINKEDIN_KIT.headlines) {
    const check = evaluateHeadlineLength(option.text);
    assert.equal(
      check.isValid,
      true,
      `Headline ${option.id} exceeded ${LINKEDIN_HEADLINE_LIMIT} chars (${check.length})`
    );
  }
});

test('default Data & AI Automation CV fits cleanly and exports strictly to 1 A4 PDF page', () => {
  const cv = buildInitialCvDocument();
  const fit = assessOnePageFit(cv);
  assert.notEqual(fit.status, 'overflow-risk');

  const doc = buildCvPdfDoc(cv);
  assert.equal(
    doc.getNumberOfPages(),
    1,
    `CV spilled onto ${doc.getNumberOfPages()} pages`
  );
});

test('applyEnrichmentToCv updates chatbot URL and appends extra tools idempotently', () => {
  const cv = buildInitialCvDocument();
  const enriched = applyEnrichmentToCv(cv, {
    chatbotRepoOrDemoUrl: 'github.com/syedjasim-analytics/support-bot',
    automationToolsExtra: 'n8n, Make.com',
    clientImpactMetric: 'Cut customer support response time by 80%',
    workPreference: 'Remote',
    additionalProjectsNote: '',
  });

  const chatbot = enriched.projects.find((p) => p.id === 'support-chatbot');
  assert.equal(chatbot?.linkUrl, 'https://github.com/syedjasim-analytics/support-bot');

  const automationSkill = enriched.skills.find((s) => s.id === 'automation');
  assert.ok(automationSkill?.items.includes('n8n, Make.com'));

  const enrichedTwice = applyEnrichmentToCv(enriched, {
    chatbotRepoOrDemoUrl: 'github.com/syedjasim-analytics/support-bot',
    automationToolsExtra: 'n8n, Make.com',
    clientImpactMetric: 'Cut customer support response time by 80%',
    workPreference: 'Remote',
    additionalProjectsNote: '',
  });
  const twiceSkill = enrichedTwice.skills.find((s) => s.id === 'automation');
  assert.equal(twiceSkill?.items.match(/n8n, Make\.com/g)?.length, 1);
});

test('applyPortfolioUrlToCv syncs portfolio URL across CV header, chatbot project, and moreWork', () => {
  const cv = buildInitialCvDocument();
  const updated = applyPortfolioUrlToCv(
    cv,
    'https://ais-pre-kseh5c2t2duhosafx66emb-265411143855.asia-east1.run.app'
  );
  assert.equal(
    updated.contact.portfolioUrl,
    'https://ais-pre-kseh5c2t2duhosafx66emb-265411143855.asia-east1.run.app'
  );
  const chatbot = updated.projects.find((p) => p.id === 'support-chatbot');
  assert.equal(
    chatbot?.linkUrl,
    'https://ais-pre-kseh5c2t2duhosafx66emb-265411143855.asia-east1.run.app/?demo=chatbot'
  );
  assert.ok(
    updated.moreWorkText.includes(
      'ais-pre-kseh5c2t2duhosafx66emb-265411143855.asia-east1.run.app'
    )
  );
  assert.equal(buildCvPdfDoc(updated).getNumberOfPages(), 1);
});

test('buildPdfFilename formats clean ATS filename', () => {
  assert.equal(buildPdfFilename('MUHAMMAD JASIM ALI'), 'MUHAMMAD_JASIM_ALI_CV_2026.pdf');
});
