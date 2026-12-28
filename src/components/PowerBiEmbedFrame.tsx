import React, { useRef, useState } from 'react';
import { ArrowUpRight, Loader2, Maximize2, Minimize2, Play } from 'lucide-react';

interface PowerBiEmbedFrameProps {
  title: string;
  liveUrl: string;
  screenshotUrl?: string;
  screenshotAlt: string;
  autoLoad?: boolean;
  onExpandRequest?: () => void;
}

export const PowerBiEmbedFrame: React.FC<PowerBiEmbedFrameProps> = ({
  title,
  liveUrl,
  screenshotUrl,
  screenshotAlt,
  autoLoad = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadedRequested, setLoadedRequested] = useState(autoLoad);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleLoad = () => {
    setLoadedRequested(true);
    setIframeLoaded(false);
  };

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      }
    } catch {
      // Fallback: leave external Power BI link visible
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full bg-[#141418] border border-[#27272A] rounded-lg overflow-hidden relative"
    >
      {screenshotUrl && !loadedRequested ? (
        <div className="relative aspect-[16/9] w-full">
          <img
            src={screenshotUrl}
            alt={screenshotAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="p-3 bg-[#1A1A1F] border-t border-[#27272A] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleLoad}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-[14px] font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Load live report</span>
            </button>
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[14px] font-medium text-[#F2B134] hover:underline underline-offset-4 whitespace-nowrap"
            >
              <span>Open in Power BI</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : loadedRequested ? (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1A1A1F] border-b border-[#27272A]">
            <span className="text-[14px] text-[#A1A1AA] truncate">
              {iframeLoaded ? 'Live Power BI report ready' : 'Loading live Power BI report...'}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'View report fullscreen'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[14px] font-medium text-[#F4F4F5] bg-[#111113] border border-[#27272A] hover:border-[#F2B134] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
              </button>
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[14px] font-medium text-[#F2B134] hover:underline underline-offset-4 whitespace-nowrap"
              >
                <span>Open</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            className={`relative w-full ${
              isFullscreen ? 'h-[calc(100vh-52px)]' : 'aspect-[16/10]'
            }`}
          >
            {!iframeLoaded && (
              <div
                role="status"
                aria-live="polite"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#141418]"
              >
                <Loader2
                  className="w-7 h-7 animate-spin text-[#F2B134]"
                  aria-hidden="true"
                />
                <p className="text-[15px] text-[#A1A1AA]">
                  Loading interactive Power BI report...
                </p>
              </div>
            )}
            <iframe
              title={`${title} — Live Power BI Report`}
              src={liveUrl}
              onLoad={() => setIframeLoaded(true)}
              className="w-full h-full border-0"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      ) : (
        <div className="py-12 sm:py-16 px-6 flex flex-col items-center justify-center text-center gap-4">
          <div className="space-y-1 max-w-md">
            <p className="text-[16px] font-medium text-[#F4F4F5]">
              Interactive Power BI Report
            </p>
            <p className="text-[15px] text-[#A1A1AA]">
              Click below to load the published Power BI dashboard on demand, or open it full screen.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleLoad}
              className="inline-flex items-center gap-2 px-4 py-2 text-[15px] font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B134]"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Load live report</span>
            </button>
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[15px] font-medium text-[#F4F4F5] bg-[#1A1A1F] border border-[#27272A] hover:border-[#F2B134] rounded-md transition-colors whitespace-nowrap"
            >
              <span>Open in Power BI</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
