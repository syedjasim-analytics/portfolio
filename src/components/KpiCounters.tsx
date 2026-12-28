import React, { useEffect, useRef, useState } from 'react';
import { KpiCounterItem, VERIFIED_KPI_COUNTERS } from '../data/portfolioData';
import { formatCounterValue } from '../utils/portfolioLogic';

const SingleCounter: React.FC<{ item: KpiCounterItem; shouldAnimate: boolean }> = ({
  item,
  shouldAnimate,
}) => {
  const [displayValue, setDisplayValue] = useState(
    shouldAnimate ? item.target : 0
  );
  const animatedRef = useRef(shouldAnimate);

  useEffect(() => {
    if (!shouldAnimate || animatedRef.current) {
      if (shouldAnimate) {
        setDisplayValue(item.target);
      }
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      animatedRef.current = true;
      setDisplayValue(item.target);
      return;
    }

    animatedRef.current = true;
    const duration = 900;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(item.target * eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(item.target);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldAnimate, item.target]);

  return (
    <div className="bg-[#1A1A1F] border border-[#27272A] rounded-lg p-5">
      <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F4F5] tabular-nums">
        {formatCounterValue(shouldAnimate ? displayValue : 0, {
          decimals: item.decimals,
          prefix: item.prefix,
          suffix: item.suffix,
        })}
      </p>
      <p className="mt-1 text-[15px] font-medium text-[#F4F4F5]">
        {item.label}
      </p>
      <p className="mt-0.5 text-[14px] text-[#A1A1AA]">
        {item.source}
      </p>
    </div>
  );
};

export const KpiCounters: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasEntered, setHasEntered] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  useEffect(() => {
    if (hasEntered) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasEntered]);

  return (
    <div
      ref={containerRef}
      aria-label="Verified project metrics"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {VERIFIED_KPI_COUNTERS.map((item) => (
        <SingleCounter key={item.id} item={item} shouldAnimate={hasEntered} />
      ))}
    </div>
  );
};
