import test from 'node:test';
import assert from 'node:assert/strict';
import { CHATBOT_PERSONAS } from '../data/chatbotPersonas';
import {
  buildDeterministicSupportReply,
  classifySupportIntent,
  createEscalationTicket,
  parseSupportApiPayload,
} from './chatbotEngine';

test('classifySupportIntent prioritizes P1 billing and medical escalations over general FAQ', () => {
  const billing = classifySupportIntent('I was double charged $149, connect me to human support');
  assert.equal(billing.escalateToHuman, true);
  assert.equal(billing.priority, 'P1');

  const medical = classifySupportIntent('Patient has chest tightness and dizziness');
  assert.equal(medical.escalateToHuman, true);
  assert.equal(medical.priority, 'P1');

  const visual = classifySupportIntent('Here is a photo of my damaged package', true);
  assert.equal(visual.intent, 'Multimodal Visual Inspection');
  assert.equal(visual.priority, 'P2');
});

test('buildDeterministicSupportReply answers Jasim hiring & LLM questions accurately', () => {
  const response = buildDeterministicSupportReply(
    'jasim-desk',
    'fast-faq',
    'Does Jasim integrate OpenAI, Claude, and Gemini APIs?'
  );
  assert.equal(response.intent, 'Technical Capabilities');
  assert.equal(response.escalateToHuman, false);
  assert.ok(response.reply.includes('OpenAI'));
  assert.ok(response.reply.includes('Claude'));
  assert.ok(response.reply.includes('Gemini'));
});

test('buildDeterministicSupportReply triggers P1 human handoff for NovaCart billing disputes', () => {
  const response = buildDeterministicSupportReply(
    'novacart',
    'escalation-router',
    'I was double charged on my credit card'
  );
  assert.equal(response.escalateToHuman, true);
  assert.equal(response.ticketPriority, 'P1');
  assert.equal(response.resolutionStatus, 'Escalated to Human Agent');
});

test('parseSupportApiPayload unwraps markdown-fenced JSON and handles malformed text gracefully', () => {
  const fenced = `\`\`\`json
{
  "reply": "Order #NC-7310 is out for delivery today.",
  "intent": "Order Tracking",
  "modelRoute": "Gemini 4 Hydrogen · Low Latency",
  "resolutionStatus": "Resolved Automatically",
  "escalateToHuman": false,
  "ticketPriority": "P3",
  "ticketSummary": "Customer tracked #NC-7310",
  "suggestedFollowUps": ["Check return window"]
}
\`\`\``;
  const parsed = parseSupportApiPayload(fenced);
  assert.equal(parsed.intent, 'Order Tracking');
  assert.equal(parsed.escalateToHuman, false);
  assert.equal(parsed.ticketPriority, 'P3');
  assert.deepEqual(parsed.suggestedFollowUps, ['Check return window']);

  const fallback = parseSupportApiPayload('Plain text assistant answer', 'Fallback Intent');
  assert.equal(fallback.reply, 'Plain text assistant answer');
  assert.equal(fallback.intent, 'Fallback Intent');
});

test('createEscalationTicket produces structured CRM handoff payload', () => {
  const ticket = createEscalationTicket(
    CHATBOT_PERSONAS['jasim-desk'],
    [
      {
        id: '1',
        role: 'user',
        text: 'We want to hire Jasim for a customer support chatbot build',
        timestamp: '10:00 AM',
      },
    ],
    {
      intent: 'Recruiter & Client Handoff',
      priority: 'P2',
      summary: 'Recruiter inquiry regarding support chatbot engineering',
      escalated: true,
    }
  );
  assert.match(ticket.ticketId, /^TKT-\d{4}$/);
  assert.equal(ticket.status, 'Escalated to Human Agent');
  assert.equal(ticket.priority, 'P2');
  assert.equal(ticket.messageCount, 1);
});
