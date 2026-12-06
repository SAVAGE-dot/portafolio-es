type VisualProps = {
  className?: string;
};

export function ErpProjectVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <rect x="236" y="154" width="168" height="112" stroke="currentColor" />
      <rect x="268" y="186" width="104" height="48" stroke="var(--accent)" />
      <path
        d="M320 154 V78 M404 210 H548 M236 210 H92 M320 266 V342"
        stroke="currentColor"
      />
      <rect x="56" y="46" width="120" height="64" stroke="currentColor" />
      <rect x="464" y="178" width="120" height="64" stroke="currentColor" />
      <rect x="260" y="342" width="120" height="48" stroke="currentColor" />
      <circle cx="116" cy="78" r="4" fill="var(--primary)" />
      <circle cx="524" cy="210" r="4" fill="var(--accent)" />
      <circle cx="320" cy="366" r="4" fill="var(--primary)" />
    </svg>
  );
}
