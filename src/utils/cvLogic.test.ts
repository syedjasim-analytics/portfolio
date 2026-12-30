import test from 'node:test';
import assert from 'node:assert/strict';
import { buildInitialCvDocument } from '../data/jasimData';
import { assessOnePageFit, buildPdfFilename } from './cvLogic';
import { buildCvPdfDoc } from './pdfExport';

test('CV document matches updated Fabric/Azure profile and verified links', () => {
  const cv = buildInitialCvDocument();
  assert.equal(cv.fullName, 'MUHAMMAD JASIM ALI');
  assert.equal(
    cv.roleTitle,
    'ANALYTICS ENGINEER & BI DEVELOPER | FABRIC, AZURE & POWER BI'
  );
  assert.equal(cv.contact.email, 'syedjasim76@gmail.com');
  assert.equal(cv.contact.portfolioUrl, 'https://syedjasim-analytics.github.io/portfolio/');
  assert.equal(cv.contact.linkedinUrl, 'https://www.linkedin.com/in/syed-jasim-ali/');
  assert.equal(cv.contact.githubUrl, 'https://github.com/syedjasim-analytics');

  assert.equal(cv.skills.length, 5);
  assert.equal(cv.projects.length, 6);
  assert.equal(cv.projects[0].id, 'fabric-medallion-retail');
  assert.equal(
    cv.projects[0].linkUrl,
    'https://github.com/syedjasim-analytics/retail-medallion-fabric'
  );
  assert.equal(
    cv.projects.some((p) => p.id === 'llm-chatbot'),
    false
  );
  for (let i = 1; i <= 4; i++) {
    assert.ok(cv.projects[i].linkUrl.startsWith('https://app.powerbi.com/view?r='));
  }
  assert.equal(/\baws\b/i.test(JSON.stringify(cv)), false);

  assert.equal(
    cv.certifications[0].url,
    'https://drive.google.com/file/d/1Xg8q9CZVw6htXBmL7hjwp8da2jJXpayT/view?usp=sharing'
  );
  assert.equal(
    cv.certifications[1].url,
    'https://exam.skillcourse.in/student/view_certificate?uid=SC-DFDAF2E0B7'
  );
});

test('CV fits cleanly and exports strictly to 1 A4 PDF page', () => {
  const cv = buildInitialCvDocument();
  const fit = assessOnePageFit(cv);
  assert.notEqual(fit.status, 'overflow-risk');

  const doc = buildCvPdfDoc(cv);
  assert.equal(doc.getNumberOfPages(), 1);
});

test('buildPdfFilename returns clean ATS filename', () => {
  assert.equal(buildPdfFilename('MUHAMMAD JASIM ALI'), 'MUHAMMAD_JASIM_ALI_CV.pdf');
});
