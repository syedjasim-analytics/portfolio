import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { EnrichmentAnswers } from '../types/cv';

interface SkillAuditViewProps {
  answers: EnrichmentAnswers;
  onChangeAnswers: (updater: (prev: EnrichmentAnswers) => EnrichmentAnswers) => void;
  onApplyToCv: () => void;
}

export const SkillAuditView: React.FC<SkillAuditViewProps> = ({
  answers,
  onChangeAnswers,
  onApplyToCv,
}) => {
  const [appliedNotice, setAppliedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyToCv();
    setAppliedNotice(true);
    setTimeout(() => setAppliedNotice(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Optional Details to Make Your CV Even Stronger
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Your CV and PDF are already complete and ready to download using everything
          you shared. If you want to push your interview conversion even higher, add
          any of these 4 concrete proof points below and apply them directly to your CV.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div>
          <label
            htmlFor="enrich-chatbot-url"
            className="block text-sm font-semibold text-slate-900"
          >
            1. Live Link or GitHub Repo for Your Customer Support Chatbot
          </label>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            Right now it points to your main GitHub profile. A direct repo or live demo
            link gets 2x more recruiter clicks.
          </p>
          <input
            id="enrich-chatbot-url"
            type="text"
            placeholder="e.g. https://github.com/syedjasim-analytics/ai-support-chatbot"
            value={answers.chatbotRepoOrDemoUrl}
            onChange={(e) =>
              onChangeAnswers((prev) => ({
                ...prev,
                chatbotRepoOrDemoUrl: e.target.value,
              }))
            }
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
          />
        </div>

        <div>
          <label
            htmlFor="enrich-tools"
            className="block text-sm font-semibold text-slate-900"
          >
            2. Any Extra Workflow or Backend Tools You Use?
          </label>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            If you also use n8n, Make.com, Zapier, FastAPI, LangChain, Node.js, or
            WhatsApp Cloud API, add them here.
          </p>
          <input
            id="enrich-tools"
            type="text"
            placeholder="e.g. n8n, FastAPI, WhatsApp Cloud API, Webhooks"
            value={answers.automationToolsExtra}
            onChange={(e) =>
              onChangeAnswers((prev) => ({
                ...prev,
                automationToolsExtra: e.target.value,
              }))
            }
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
          />
        </div>

        <div>
          <label
            htmlFor="enrich-metric"
            className="block text-sm font-semibold text-slate-900"
          >
            3. Specific Impact Number from Your Chatbots or Automations
          </label>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            For example: &ldquo;Automated 500+ monthly social media replies&rdquo; or
            &ldquo;Reduced support response time from 2 hours to under 10 seconds&rdquo;.
          </p>
          <input
            id="enrich-metric"
            type="text"
            placeholder="e.g. Automated 85% of repetitive website and social media inquiries"
            value={answers.clientImpactMetric}
            onChange={(e) =>
              onChangeAnswers((prev) => ({
                ...prev,
                clientImpactMetric: e.target.value,
              }))
            }
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
          />
        </div>

        <div>
          <label
            htmlFor="enrich-project"
            className="block text-sm font-semibold text-slate-900"
          >
            4. Any Specific Client Automation Project to Highlight Separately?
          </label>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            Optional: Describe one real client workflow you built (e.g., Instagram/Facebook
            comment-to-DM lead capture + Google Sheets daily summary).
          </p>
          <textarea
            id="enrich-project"
            rows={3}
            placeholder="e.g. Built an automated Instagram & Facebook comment/DM reply assistant using Claude API and Python that qualifies leads and logs daily summaries."
            value={answers.additionalProjectsNote}
            onChange={(e) =>
              onChangeAnswers((prev) => ({
                ...prev,
                additionalProjectsNote: e.target.value,
              }))
            }
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            {appliedNotice && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Details added to your CV preview</span>
              </span>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-[#1B365D] hover:bg-[#152b4a] rounded-lg transition-colors whitespace-nowrap"
          >
            Apply Details to CV
          </button>
        </div>
      </form>
    </div>
  );
};
