import type { ReactNode } from "react";

type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  children: ReactNode;
};

export function SectionHeading({ id, eyebrow, children }: SectionHeadingProps) {
  return (
    <div data-chapter-heading className="max-w-3xl">
      {eyebrow ? (
        <p className="font-mono text-label text-accent uppercase">{eyebrow}</p>
      ) : null}
      <h2 id={id} className="mt-3 font-display text-heading-1 text-balance">
        {children}
      </h2>
    </div>
  );
}
