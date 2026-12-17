import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LINKEDIN_CONNECT_NOTE_MAX_CHARS,
  advanceProspectAfterSend,
  auditSeenMessage,
  computePipelineMetrics,
  filterOutreachProspects,
  generateOutreachSequence,
  parseOutreachBackupJson,
} from './outreachEngine';
import { buildSampleProspects } from '../data/outreachPlaybook';

test('generateOutreachSequence enforces LinkedIn 300-char connection note cap and withholds relocation asks from opener', () => {
  const draft = generateOutreachSequence({
    name: 'Callum MacLeod',
    role: 'Co-Founder & Head of Data Operations',
    company: 'Highland Predictive Engineering & Consulting Group Edinburgh',
    region: 'Scotland',
    personaType: 'startup-founder',
    hook: 'Your super detailed thread on automating daily KPI reports and client onboarding pipelines across distributed fintech teams in Scotland without hiring three full-time spreadsheet analysts',
  });

  assert.ok(
    draft.connectionNote.length <= LINKEDIN_CONNECT_NOTE_MAX_CHARS,
    `Connection note length ${draft.connectionNote.length} exceeded 300 chars`
  );
  assert.equal(draft.source, 'zero-token-template');
  assert.equal(/\b(visa|sponsor|relocat)\b/i.test(draft.openerDm), false);
  assert.ok(draft.openerDm.includes('?'));
  assert.ok(/scotland|edinburgh|glasgow/i.test(draft.pathwayDm));

  const verbHookDraft = generateOutreachSequence({
    name: 'Callum Reid',
    role: 'Founder',
    company: 'Edinburgh FinTech',
    region: 'Scotland',
    personaType: 'startup-founder',
    hook: 'Built an automated UK merchant dashboard',
  });
  assert.ok(verbHookDraft.connectionNote.includes('how you built an automated UK merchant dashboard'));
});

test('auditSeenMessage flags premature relocation ask, formal job plea, and over-long walls of text', () => {
  const badAudit = auditSeenMessage(
    'Hi sir please help me I am looking for job in NYC and want to know how to get visa sponsor and relocate there quickly because I do Power BI and Excel and Python and SQL and dashboards and reports and AI automation for companies and need guidance from you right now so please check my profile and reply soon.'
  );
  assert.equal(badAudit.replyLikelihood, 'High Risk of Seen-No-Reply');
  assert.ok(badAudit.issues.some((i) => i.id === 'premature-relocation'));
  assert.ok(badAudit.issues.some((i) => i.id === 'generic-hierarchy'));
  assert.ok(badAudit.issues.some((i) => i.id === 'no-question'));

  const strongAudit = auditSeenMessage(
    'Thanks for connecting, Rachel! Loved your breakdown on automated reporting for lean agency teams. Curious—what still eats the most weekly hours on your analytics desk right now?'
  );
  assert.equal(strongAudit.replyLikelihood, 'Strong');
  assert.equal(strongAudit.issues.length, 0);
});

test('filterOutreachProspects and computePipelineMetrics track NYC/Scotland counts and follow-ups accurately', () => {
  const samples = buildSampleProspects();
  const scotland = filterOutreachProspects(samples, {
    search: '',
    region: 'Scotland',
    stage: 'ALL',
  });
  assert.equal(scotland.length, 2);

  const seenOnly = filterOutreachProspects(samples, {
    search: 'Harborline',
    region: 'NYC',
    stage: 'seen-no-reply',
  });
  assert.equal(seenOnly.length, 1);

  const metrics = computePipelineMetrics(samples, '2026-12-16');
  assert.equal(metrics.total, 3);
  assert.equal(metrics.nycCount, 1);
  assert.equal(metrics.scotlandCount, 2);
  assert.equal(metrics.seenCount, 1);
  assert.equal(metrics.repliedOrAdviceCount, 1);
  assert.equal(metrics.followUpsDueCount, 2);
});

test('advanceProspectAfterSend updates stage and schedules Day-4 follow-up', () => {
  const sample = buildSampleProspects()[2]; // drafting
  const afterOpener = advanceProspectAfterSend(sample, 'opener', '2026-12-16');
  assert.equal(afterOpener.stage, 'seen-no-reply');
  assert.equal(afterOpener.lastContactedAt, '2026-12-16');
  assert.equal(afterOpener.nextFollowUpDate, '2026-12-20');
});

test('parseOutreachBackupJson validates and normalizes exported pipeline JSON', () => {
  const samples = buildSampleProspects();
  const restored = parseOutreachBackupJson(JSON.stringify(samples));
  assert.equal(restored.length, samples.length);
  assert.equal(restored[0].region, 'NYC');
  assert.throws(() => parseOutreachBackupJson('{"not":"array"}'));
});
