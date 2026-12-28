import React, { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { PIPELINE_STEPS } from '../data/portfolioData';

export const InteractivePipeline: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeStep = PIPELINE_STEPS[activeIndex];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % PIPELINE_STEPS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + PIPELINE_STEPS.length) % PIPELINE_STEPS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = PIPELINE_STEPS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    setActiveIndex(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Analytics workflow pipeline"
        className="flex flex-wrap items-center gap-y-2 gap-x-1"
      >
        {PIPELINE_STEPS.map((step, idx) => {
          const isActive = idx === activeIndex;
          return (
            <React.Fragment key={step.id}>
              <button
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`pipeline-tab-${step.id}`}
                aria-selected={isActive}
                aria-controls={`pipeline-panel-${step.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`px-3.5 py-2 text-[14px] sm:text-[15px] font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B134] ${
                  isActive
                    ? 'bg-[#F2B134] text-[#111113] border-[#F2B134]'
                    : 'bg-[#1A1A1F] text-[#F4F4F5] border-[#27272A] hover:border-[#F2B134]'
                }`}
              >
                {step.label}
              </button>
              {idx < PIPELINE_STEPS.length - 1 && (
                <ChevronRight
                  className="w-4 h-4 text-[#71717A] shrink-0"
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`pipeline-panel-${activeStep.id}`}
        aria-labelledby={`pipeline-tab-${activeStep.id}`}
        className="filter-fade-in bg-[#1A1A1F] border border-[#27272A] rounded-lg p-5 sm:p-6 space-y-1.5"
        key={activeStep.id}
      >
        <p className="text-[14px] font-medium text-[#F2B134]">
          Step {activeIndex + 1} of {PIPELINE_STEPS.length} · {activeStep.label}
        </p>
        <p className="text-[17px] font-semibold text-[#F4F4F5]">
          {activeStep.summary}
        </p>
        <p className="text-[15px] text-[#A1A1AA] max-w-[70ch]">
          {activeStep.detail}
        </p>
      </div>
    </div>
  );
};
