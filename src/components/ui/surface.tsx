import type { ReactNode } from "react";

type SurfaceProps = {
  children: ReactNode;
  className?: string;
};

export function Surface({ children, className = "" }: SurfaceProps) {
  return (
    <div
      className={`rounded-lg border border-border bg-surface shadow-elevation ${className}`}
    >
      {children}
    </div>
  );
}
