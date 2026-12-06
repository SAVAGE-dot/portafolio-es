type VisualProps = {
  className?: string;
};

export function PosBillingVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <rect x="48" y="92" width="140" height="220" stroke="currentColor" />
      <path d="M72 140 H164 M72 172 H140 M72 204 H156" stroke="var(--accent)" />
      <path d="M188 202 H268" stroke="currentColor" />
      <rect x="268" y="128" width="120" height="148" stroke="currentColor" />
      <path d="M292 168 H364 M292 200 H340" stroke="currentColor" />
      <path d="M388 202 H468" stroke="currentColor" />
      <rect x="468" y="92" width="124" height="220" stroke="var(--primary)" />
      <path
        d="M492 148 H568 M492 188 H548 M492 228 H560"
        stroke="currentColor"
      />
      <circle cx="530" cy="280" r="4" fill="var(--accent)" />
    </svg>
  );
}
