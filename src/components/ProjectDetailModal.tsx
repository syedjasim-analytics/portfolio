import React, { useEffect } from 'react';
import { ArrowUpRight, MessageSquare, X } from 'lucide-react';
import { PortfolioProject } from '../data/portfolioData';

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onLaunchDemo?: (project: PortfolioProject) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onLaunchDemo,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#0F172A] border border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-800">
          <div>
            <p className="text-xs text-teal-300 font-medium">
              {project.categoryLabel} · {project.metric}
            </p>
            <h3
              id="project-modal-title"
              className="mt-1 font-display text-xl font-bold text-slate-100 tracking-tight"
            >
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-300 leading-relaxed">{project.summary}</p>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Key Deliverables
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              {project.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-teal-300 font-mono text-xs mt-1">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-mono text-slate-400">{project.stack}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              {project.hasLiveDemo && onLaunchDemo && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLaunchDemo(project);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Launch Live Demo</span>
                </button>
              )}
              <a
                href={project.linkUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  project.hasLiveDemo
                    ? 'text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700'
                    : 'text-slate-950 bg-teal-300 hover:bg-teal-200'
                }`}
              >
                <span>{project.linkLabel}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
