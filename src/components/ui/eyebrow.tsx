import type { ReactNode } from "react";

type EyebrowProps = {
  children: ReactNode;
  className?: string;
};

export function Eyebrow({ children, className = "" }: EyebrowProps) {
  return (
    <p className={`font-mono text-label text-accent uppercase ${className}`}>
      {children}
    </p>
  );
}
