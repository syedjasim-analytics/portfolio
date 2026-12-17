import React, { useState } from 'react';
import { ArrowUpRight, Eye, MessageSquare } from 'lucide-react';
import { PortfolioProject } from '../data/portfolioData';

interface PortfolioProjectCardProps {
  project: PortfolioProject;
  onInspect: (project: PortfolioProject) => void;
  onLaunchDemo?: (project: PortfolioProject) => void;
}

const SecondaryVisual: React.FC<{ type?: PortfolioProject['visualType'] }> = ({
  type,
}) => {
  if (type === 'aqi') {
    return (
      <div className="w-full h-full bg-[#0B1221] flex items-center justify-center p-4 relative overflow-hidden">
        <svg
          viewBox="0 0 320 160"
          className="w-full h-full opacity-90"
          aria-hidden="true"
        >
          <line x1="20" y1="45" x2="305" y2="45" stroke="#1E293B" strokeWidth="1" />
          <line x1="20" y1="85" x2="305" y2="85" stroke="#1E293B" strokeWidth="1" />
          <line x1="20" y1="125" x2="305" y2="125" stroke="#1E293B" strokeWidth="1" />
          <path
            d="M20,120 Q80,60 140,95 T260,55 T305,75"
            fill="none"
            stroke="#5EEAD4"
            strokeWidth="2.5"
          />
          <path
            d="M20,135 Q95,95 160,110 T280,85"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle cx="80" cy="78" r="4.5" fill="#5EEAD4" />
          <circle cx="140" cy="95" r="4" fill="#38BDF8" />
          <circle cx="220" cy="68" r="5" fill="#5EEAD4" />
          <circle cx="260" cy="55" r="4" fill="#38BDF8" />
        </svg>
      </div>
    );
  }

  if (type === 'housing') {
    return (
      <div className="w-full h-full bg-[#0B1221] flex items-center justify-center p-4 relative overflow-hidden">
        <svg viewBox="0 0 320 160" className="w-full h-full" aria-hidden="true">
          <line x1="25" y1="140" x2="305" y2="140" stroke="#1E293B" strokeWidth="1" />
          {[
            { x: 35, h: 48, fill: '#1E293B' },
            { x: 75, h: 68, fill: '#334155' },
            { x: 115, h: 86, fill: '#475569' },
            { x: 155, h: 72, fill: '#334155' },
            { x: 195, h: 108, fill: '#5EEAD4' },
            { x: 235, h: 92, fill: '#38BDF8' },
            { x: 275, h: 118, fill: '#5EEAD4' },
          ].map((bar, idx) => (
            <rect
              key={idx}
              x={bar.x}
              y={140 - bar.h}
              width="22"
              height={bar.h}
              rx="3"
              fill={bar.fill}
            />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#0B1221] flex items-center justify-center p-4 relative overflow-hidden">
      <svg viewBox="0 0 320 160" className="w-full h-full" aria-hidden="true">
        <rect
          x="28"
          y="26"
          width="118"
          height="108"
          rx="8"
          fill="#1E293B"
          stroke="#334155"
        />
        <rect
          x="166"
          y="26"
          width="126"
          height="48"
          rx="8"
          fill="#1E293B"
          stroke="#334155"
        />
        <rect
          x="166"
          y="86"
          width="126"
          height="48"
          rx="8"
          fill="#1E293B"
          stroke="#334155"
        />
        <circle
          cx="87"
          cy="80"
          r="28"
          fill="none"
          stroke="#5EEAD4"
          strokeWidth="7"
          strokeDasharray="125 60"
        />
        <line
          x1="184"
          y1="50"
          x2="268"
          y2="50"
          stroke="#38BDF8"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="184"
          y1="110"
          x2="248"
          y2="110"
          stroke="#5EEAD4"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const PortfolioProjectCard: React.FC<PortfolioProjectCardProps> = ({
  project,
  onInspect,
  onLaunchDemo,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group relative grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 p-4 sm:-mx-4 rounded-xl transition-all duration-200 hover:bg-slate-800/45 hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.12)] lg:group-hover/list:opacity-55 lg:hover:!opacity-100">
      {/* Left Thumbnail Column */}
      <div className="sm:col-span-4 pt-1">
        {project.hasLiveDemo && onLaunchDemo ? (
          <button
            type="button"
            onClick={() => onLaunchDemo(project)}
            aria-label={`Open live demo for ${project.title}`}
            className="block w-full text-left aspect-video rounded-lg overflow-hidden border border-teal-300/35 bg-[#0B1221] group-hover:border-teal-300/70 transition-colors relative cursor-pointer"
          >
            {project.imageUrl && !imgFailed ? (
              <img
                src={project.imageUrl}
                alt={project.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <SecondaryVisual type={project.visualType} />
            )}
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950/90 border border-teal-300/40 text-[10px] font-mono font-semibold text-teal-300">
              LIVE AI DEMO
            </span>
          </button>
        ) : (
          <div className="aspect-video w-full rounded-lg overflow-hidden border border-slate-700/50 bg-[#0B1221] group-hover:border-teal-300/40 transition-colors">
            {project.imageUrl && !imgFailed ? (
              <img
                src={project.imageUrl}
                alt={project.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  project.id === 'hospital-er'
                    ? 'scale-[1.14] group-hover:scale-[1.18]'
                    : 'group-hover:scale-[1.03]'
                }`}
              />
            ) : (
              <SecondaryVisual type={project.visualType} />
            )}
          </div>
        )}
      </div>

      {/* Right Editorial Details */}
      <div className="sm:col-span-8 flex flex-col">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span className="font-medium text-teal-300">{project.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-300">{project.metric}</span>
        </div>

        <h3 className="mt-1.5 font-display text-base sm:text-lg font-semibold text-slate-100 group-hover:text-teal-300 transition-colors leading-snug">
          {project.hasLiveDemo && onLaunchDemo ? (
            <button
              type="button"
              onClick={() => onLaunchDemo(project)}
              className="inline text-left cursor-pointer"
            >
              {(() => {
                const parts = project.title.trim().split(' ');
                const lastWord = parts.pop() || '';
                return (
                  <>
                    {parts.length > 0 ? `${parts.join(' ')} ` : ''}
                    <span className="whitespace-nowrap">
                      {lastWord}
                      <ArrowUpRight
                        className="inline-block w-3.5 h-3.5 ml-1 -translate-y-0.5 text-teal-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-1"
                        aria-hidden="true"
                      />
                    </span>
                  </>
                );
              })()}
            </button>
          ) : (
            <a
              href={project.linkUrl}
              target="_blank"
              rel="noreferrer"
              className="inline"
            >
              {(() => {
                const parts = project.title.trim().split(' ');
                const lastWord = parts.pop() || '';
                return (
                  <>
                    {parts.length > 0 ? `${parts.join(' ')} ` : ''}
                    <span className="whitespace-nowrap">
                      {lastWord}
                      <ArrowUpRight
                        className="inline-block w-3.5 h-3.5 ml-1 -translate-y-0.5 text-slate-400 group-hover:text-teal-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-1"
                        aria-hidden="true"
                      />
                    </span>
                  </>
                );
              })()}
            </a>
          )}
        </h3>

        <p className="mt-2 text-sm text-slate-400 leading-relaxed">
          {project.summary}
        </p>

        <p className="mt-3 text-xs font-mono text-slate-500">
          {project.stack}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-4">
          {project.hasLiveDemo && onLaunchDemo && (
            <button
              type="button"
              onClick={() => onLaunchDemo(project)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-md transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Launch Live Demo</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onInspect(project)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-teal-300 transition-colors whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Case Study</span>
          </button>

          <a
            href={project.linkUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-teal-200 transition-colors whitespace-nowrap"
          >
            <span>{project.linkLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
};
