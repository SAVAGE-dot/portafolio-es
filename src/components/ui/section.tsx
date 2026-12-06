import type { ReactNode } from "react";

type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
};

export function Section({ id, children, className = "" }: SectionProps) {
  return (
    <section
      id={id}
      data-chapter={id}
      className={`py-[var(--section-space)] ${className}`}
      aria-labelledby={id ? `${id}-title` : undefined}
    >
      {children}
    </section>
  );
}
