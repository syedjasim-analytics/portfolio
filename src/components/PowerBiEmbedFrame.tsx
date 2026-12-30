import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
} from 'lucide-react';
import { ProjectHighlight, ProjectSlide } from '../data/portfolioData';

interface PowerBiEmbedFrameProps {
  title: string;
  liveUrl: string;
  screenshotUrl?: string;
  screenshotAlt: string;
  autoLoad?: boolean;
  repoSummary?: string;
  repoHighlights?: ProjectHighlight[];
  slides?: ProjectSlide[];
  deckPdfUrl?: string;
  onExpandRequest?: () => void;
}

export const PowerBiEmbedFrame: React.FC<PowerBiEmbedFrameProps> = ({
  title,
  liveUrl,
  screenshotUrl,
  screenshotAlt,
  autoLoad = false,
  repoSummary,
  repoHighlights,
  slides,
  deckPdfUrl,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadedRequested, setLoadedRequested] = useState(autoLoad);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const isPowerBiEmbed = liveUrl.startsWith('https://app.powerbi.com/view?r=');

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

  if (!isPowerBiEmbed) {
    const repoSlug = liveUrl
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/\/$/, '');

    const hasSlides = slides && slides.length > 0;
    const currentSlide = hasSlides ? slides[activeSlide] ?? slides[0] : null;

    const goPrev = () => {
      if (!hasSlides) return;
      setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    const goNext = () => {
      if (!hasSlides) return;
      setActiveSlide((prev) => (prev + 1) % slides.length);
    };

    const handleSlideKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };

    return (
      <div className="w-full bg-[#141418] border border-[#27272A] rounded-lg overflow-hidden">
        {hasSlides && currentSlide && (
          <div
            tabIndex={0}
            onKeyDown={handleSlideKeyDown}
            aria-label={`${title} screenshot slides`}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F2B134]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#1A1A1F] border-b border-[#27272A]">
              <div className="flex items-center gap-2 text-[14px] text-[#A1A1AA] min-w-0">
                <Database className="w-4 h-4 text-[#F2B134] shrink-0" aria-hidden="true" />
                <span className="font-mono text-[#F4F4F5] truncate">{repoSlug || title}</span>
                <span aria-hidden="true" className="opacity-50 hidden sm:inline">·</span>
                <span className="tabular-nums text-[#F2B134] font-medium whitespace-nowrap">
                  Slide {String(activeSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {deckPdfUrl && (
                  <a
                    href={deckPdfUrl}
                    download="retail_medallion_linkedin_carousel.pdf"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#F4F4F5] bg-[#111113] border border-[#27272A] hover:border-[#F2B134] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PDF Deck</span>
                  </a>
                )}
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[13px] font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors whitespace-nowrap"
                >
                  <span>View on GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="relative bg-[#0B0B0E] px-12 sm:px-14 py-5 flex items-center justify-center">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 p-2 rounded-md bg-[#1A1A1F] border border-[#27272A] text-[#F4F4F5] hover:border-[#F2B134] hover:text-[#F2B134] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <img
                key={currentSlide.src}
                src={currentSlide.src}
                alt={currentSlide.title}
                className="max-h-[520px] sm:max-h-[580px] w-auto max-w-full object-contain rounded-md border border-[#27272A]"
              />

              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 p-2 rounded-md bg-[#1A1A1F] border border-[#27272A] text-[#F4F4F5] hover:border-[#F2B134] hover:text-[#F2B134] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-4 sm:px-5 py-3.5 bg-[#1A1A1F] border-t border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#F4F4F5]">
                  {currentSlide.title}
                </p>
                <p className="text-[13px] text-[#A1A1AA] mt-0.5">
                  {currentSlide.caption}
                </p>
              </div>
              <div
                role="tablist"
                aria-label="Select slide"
                className="flex items-center gap-1.5 shrink-0 flex-wrap"
              >
                {slides.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={slide.src}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show ${slide.title}`}
                      onClick={() => setActiveSlide(idx)}
                      className={`px-2.5 py-1 text-[12px] font-mono rounded border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F2B134] text-[#111113] border-[#F2B134] font-semibold'
                          : 'bg-[#111113] text-[#A1A1AA] border-[#27272A] hover:border-[#F2B134] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6 space-y-5 border-t border-[#27272A]">
          {!hasSlides && (
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[14px] font-medium text-[#F2B134]">
                  <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>GitHub Repository · Live Fabric Project</span>
                </div>
                <p className="text-[17px] font-semibold tracking-tight text-[#F4F4F5] font-mono break-all">
                  {repoSlug || title}
                </p>
                <p className="text-[15px] text-[#A1A1AA] leading-relaxed">
                  {repoSummary ??
                    'Explore the complete pipeline notebooks, semantic model schema, documentation, and PBIP/PBIR report source on GitHub.'}
                </p>
              </div>
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors whitespace-nowrap self-start shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B134]"
              >
                <span>View on GitHub</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          )}

          {hasSlides && repoSummary && (
            <p className="text-[14px] text-[#A1A1AA] leading-relaxed">
              {repoSummary}
            </p>
          )}

          {repoHighlights && repoHighlights.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {repoHighlights.map((item) => (
                <div
                  key={item.label}
                  className="bg-[#111113] border border-[#27272A] rounded-md px-4 py-3 space-y-1"
                >
                  <p className="text-[12px] text-[#A1A1AA] uppercase tracking-wider">
                    {item.label}
                  </p>
                  <p className="text-[15px] font-semibold text-[#F4F4F5] tabular-nums">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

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
