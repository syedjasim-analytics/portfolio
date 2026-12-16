import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { LinkedInKit } from '../types/cv';
import { LINKEDIN_HEADLINE_LIMIT, evaluateHeadlineLength } from '../utils/cvLogic';

interface LinkedInKitViewProps {
  kit: LinkedInKit;
  onChangeKit: (updater: (prev: LinkedInKit) => LinkedInKit) => void;
}

export const LinkedInKitView: React.FC<LinkedInKitViewProps> = ({
  kit,
  onChangeKit,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Intro Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          LinkedIn Headline &amp; About Bio Upgrade
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
          Your current LinkedIn profile only highlights Power BI and Data Analysis.
          These upgraded headlines and bio integrate your Generative AI, multi-model
          LLM API, website chatbot, and workflow automation skills so recruiters
          find you for both Data and AI Automation roles.
        </p>
      </div>

      {/* Headlines */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">
            01. Upgraded LinkedIn Headlines
          </h3>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            LinkedIn limit: {LINKEDIN_HEADLINE_LIMIT} chars
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {kit.headlines.map((option) => {
            const metrics = evaluateHeadlineLength(option.text);
            const isCopied = copiedId === option.id;
            return (
              <div
                key={option.id}
                className="py-4 first:pt-1 last:pb-0 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">
                      {option.target}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-mono tabular-nums ${
                        metrics.isValid ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {metrics.length}/{LINKEDIN_HEADLINE_LIMIT} chars
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(option.id, option.text)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Copied Headline</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Headline</span>
                      </>
                    )}
                  </button>
                </div>

                <label htmlFor={`hl-${option.id}`} className="sr-only">
                  {option.target} Headline
                </label>
                <textarea
                  id={`hl-${option.id}`}
                  rows={2}
                  value={option.text}
                  onChange={(e) =>
                    onChangeKit((prev) => ({
                      ...prev,
                      headlines: prev.headlines.map((h) =>
                        h.id === option.id ? { ...h, text: e.target.value } : h
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50/70 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* About Bio & Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              02. Upgraded About / Bio Section
            </h3>
            <button
              type="button"
              onClick={() => handleCopy('about-bio', kit.aboutBio)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1B365D] hover:bg-[#152b4a] rounded-lg transition-colors whitespace-nowrap"
            >
              {copiedId === 'about-bio' ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied Bio</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy About Bio</span>
                </>
              )}
            </button>
          </div>
          <label htmlFor="linkedin-about-bio" className="sr-only">
            LinkedIn About Bio
          </label>
          <textarea
            id="linkedin-about-bio"
            rows={15}
            value={kit.aboutBio}
            onChange={(e) =>
              onChangeKit((prev) => ({ ...prev, aboutBio: e.target.value }))
            }
            className="w-full px-3.5 py-3 text-sm leading-relaxed border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              03. Banner &amp; Skills Upgrade
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Update your LinkedIn cover banner text from &ldquo;DATA ANALYST&rdquo;
              to reflect your combined AI + Data positioning:
            </p>
            <div className="mt-3 p-3.5 rounded-lg bg-[#1B365D] text-white space-y-1">
              <p className="text-xs font-bold tracking-wide uppercase">
                {kit.bannerTitle}
              </p>
              <p className="text-[11px] text-slate-200 leading-snug">
                {kit.bannerSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy('banner', `${kit.bannerTitle}\n${kit.bannerSubtitle}`)
              }
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#1B365D] hover:underline"
            >
              {copiedId === 'banner' ? 'Copied banner copy' : 'Copy banner text'}
            </button>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-700 mb-2">
              Recommended LinkedIn Skills Order
            </h4>
            <p className="text-xs text-slate-700 leading-relaxed">
              {kit.topSkills.join(' · ')}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-700 mb-2">
              Featured Section Checklist
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              {kit.featuredTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-slate-400 shrink-0">
                    0{i + 1}.
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
