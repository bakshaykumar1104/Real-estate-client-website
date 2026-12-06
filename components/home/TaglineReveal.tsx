"use client";

import React, { useEffect, useRef, useState } from "react";

export function TaglineReveal({ lines }: { lines: string[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);

  const allWords = lines.flatMap((line, lineIdx) =>
    line.split(" ").map((word, wordIdx, arr) => ({
      word,
      isLastInLine: wordIdx === arr.length - 1,
      lineIdx,
    }))
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => setRevealedCount(allWords.length));
      return () => window.cancelAnimationFrame(id);
    }

    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.85;
      const end = vh * 0.25;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const nextCount = Math.round(progress * allWords.length);
      setRevealedCount((prev) => (nextCount > prev ? nextCount : prev));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          updateProgress();
          window.addEventListener("scroll", onScroll, { passive: true });
        } else {
          window.removeEventListener("scroll", onScroll);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [allWords.length]);

  return (
    <section
      aria-label="Core value statement"
      className="bg-[#000000] py-20 sm:py-24 px-4 sm:px-6 lg:px-10"
    >
      <div ref={containerRef} className="max-w-[680px] mx-auto">
        <h2 className="heading-2 text-3xl sm:text-5xl font-semibold leading-tight">
          {allWords.map((item, idx) => {
            const active = idx < revealedCount;
            return (
              <React.Fragment key={`${item.lineIdx}-${idx}`}>
                <span
                  className={`inline-block transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active ? "text-white" : "text-white/30"
                  }`}
                >
                  {item.word}
                </span>
                {item.isLastInLine ? <br /> : " "}
              </React.Fragment>
            );
          })}
        </h2>
      </div>
    </section>
  );
}
