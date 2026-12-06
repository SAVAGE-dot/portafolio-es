import type { ReactNode } from "react";

type TechnicalLabelProps = {
  children: ReactNode;
  className?: string;
  tone?: "muted" | "accent";
};

export function TechnicalLabel({
  children,
  className = "",
  tone = "muted",
}: TechnicalLabelProps) {
  const toneClass = tone === "accent" ? "text-accent" : "text-muted";

  return (
    <span
      className={`font-mono text-label uppercase ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}
