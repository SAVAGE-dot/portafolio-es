"use client";

import { useEffect, useState } from "react";

export type Chapter = {
  id: string;
  number: string;
  label: string;
};

type ChapterProgressProps = {
  label: string;
  chapters: readonly Chapter[];
};

/**
 * Wide-screen chapter index. The active chapter comes from an
 * IntersectionObserver band around the viewport middle; the rail fill is
 * driven by the scroll scene when motion is allowed.
 */
export function ChapterProgress({ label, chapters }: ChapterProgressProps) {
  const [active, setActive] = useState(chapters[0]?.id);
  const ids = chapters.map((chapter) => chapter.id).join(" ");

  useEffect(() => {
    const sections = ids
      .split(" ")
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const section of sections) {
      observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);

  return (
    <nav
      aria-label={label}
      data-chapter-progress
      className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 xl:block"
    >
      <span
        aria-hidden="true"
        className="absolute top-0 right-[0.6875rem] h-full w-px bg-border"
      />
      <span
        aria-hidden="true"
        data-chapter-rail-fill
        className="chapter-rail-fill absolute top-0 right-[0.6875rem] h-full w-px bg-primary"
      />
      <ol className="relative flex flex-col gap-1">
        {chapters.map((chapter) => {
          const current = chapter.id === active;
          return (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                aria-current={current ? "location" : undefined}
                className="chapter-link group flex min-h-7 items-center justify-end gap-3 font-mono text-[0.625rem] tracking-[0.12em] uppercase"
              >
                <span className="chapter-link-label rounded-sm bg-background/80 px-1.5 py-0.5 text-secondary">
                  {chapter.label}
                </span>
                <span className="chapter-link-mark flex size-6 items-center justify-center rounded-full border border-border bg-background text-muted">
                  {chapter.number}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
