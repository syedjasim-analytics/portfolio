import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PortfolioProject } from '../data/portfolioData';
import { PowerBiEmbedFrame } from './PowerBiEmbedFrame';

type CaseStudyTab = 'problem' | 'data-model' | 'insight' | 'live';

const TABS: Array<{ id: CaseStudyTab; label: string }> = [
  { id: 'problem', label: 'Problem' },
  { id: 'data-model', label: 'Data Model' },
  { id: 'insight', label: 'Insight' },
  { id: 'live', label: 'Live Dashboard' },
];

interface CaseStudyModalProps {
  project: PortfolioProject | null;
  initialTab?: CaseStudyTab;
  onClose: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  project,
  initialTab = 'problem',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<CaseStudyTab>(initialTab);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [project, initialTab]);

  useEffect(() => {
    if (!project) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const isPowerBiEmbed = project.liveUrl.startsWith('https://app.powerbi.com/view?r=');

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = TABS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    setActiveTab(TABS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#1A1A1F] border border-[#27272A] rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#27272A]">
          <div>
            <p className="text-[14px] text-[#A1A1AA]">
              {project.category} · {project.stack}
            </p>
            <h3
              id="case-study-title"
              className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F4F5]"
            >
              {project.title}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B134]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Keyboard-Accessible Tabs */}
        <div
          role="tablist"
          aria-label="Case study sections"
          className="px-6 pt-4 border-b border-[#27272A] flex items-center gap-1 overflow-x-auto"
        >
          {TABS.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            const label =
              tab.id === 'live' && !isPowerBiEmbed
                ? project.slides?.length
                  ? 'Slides & Repo'
                  : 'Repository'
                : tab.label;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`case-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`case-panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`px-4 py-2.5 text-[15px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F2B134] ${
                  isActive
                    ? 'border-[#F2B134] text-[#F2B134]'
                    : 'border-transparent text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="p-6 space-y-5">
          {activeTab === 'problem' && (
            <div
              role="tabpanel"
              id="case-panel-problem"
              aria-labelledby="case-tab-problem"
              className="filter-fade-in space-y-2 max-w-[70ch]"
            >
              <h4 className="text-[15px] font-semibold text-[#F4F4F5]">
                Business problem
              </h4>
              <p className="text-[16px] text-[#D4D4D8]">
                {project.businessProblem}
              </p>
            </div>
          )}

          {activeTab === 'data-model' && (
            <div
              role="tabpanel"
              id="case-panel-data-model"
              aria-labelledby="case-tab-data-model"
              className="filter-fade-in space-y-4 max-w-[70ch]"
            >
              <div className="space-y-1.5">
                <h4 className="text-[15px] font-semibold text-[#F4F4F5]">
                  Data model &amp; build summary
                </h4>
                <p className="text-[16px] text-[#D4D4D8]">
                  {project.dataModel}
                </p>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-[15px] font-semibold text-[#F4F4F5]">
                  What I built
                </h4>
                <p className="text-[16px] text-[#D4D4D8]">
                  {project.whatIBuilt}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'insight' && (
            <div
              role="tabpanel"
              id="case-panel-insight"
              aria-labelledby="case-tab-insight"
              className="filter-fade-in space-y-2 max-w-[70ch]"
            >
              <h4 className="text-[15px] font-semibold text-[#F4F4F5]">
                Key insight
              </h4>
              <p className="text-[16px] text-[#F4F4F5]">
                {project.insight}
              </p>
            </div>
          )}

          {activeTab === 'live' && (
            <div
              role="tabpanel"
              id="case-panel-live"
              aria-labelledby="case-tab-live"
              className="filter-fade-in"
            >
              <PowerBiEmbedFrame
                title={project.title}
                liveUrl={project.liveUrl}
                screenshotUrl={project.screenshotUrl}
                screenshotAlt={project.screenshotAlt}
                repoSummary={project.repoSummary}
                repoHighlights={project.repoHighlights}
                slides={project.slides}
                deckPdfUrl={project.deckPdfUrl}
              />
            </div>
          )}

          <div className="pt-4 border-t border-[#27272A] flex flex-wrap items-center justify-between gap-4">
            <p className="text-[14px] text-[#A1A1AA]">
              {project.stack}
            </p>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#F2B134] hover:underline underline-offset-4 whitespace-nowrap"
            >
              <span>{isPowerBiEmbed ? 'Open in Power BI' : 'View on GitHub'}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
