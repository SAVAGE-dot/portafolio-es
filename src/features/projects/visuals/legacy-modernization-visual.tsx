type VisualProps = {
  className?: string;
};

export function LegacyModernizationVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <rect x="36" y="48" width="220" height="180" stroke="currentColor" />
      <text
        x="56"
        y="92"
        fill="currentColor"
        className="font-mono"
        fontSize="28"
      >
        v6
      </text>
      <path d="M64 140 H220 M64 168 H180" stroke="currentColor" />
      <path d="M256 138 H312" stroke="var(--accent)" />
      <path d="M300 126 L316 138 L300 150" stroke="var(--accent)" />
      <rect x="328" y="48" width="220" height="180" stroke="var(--accent)" />
      <text
        x="348"
        y="92"
        fill="currentColor"
        className="font-mono"
        fontSize="28"
      >
        v22
      </text>
      <path d="M356 140 H512 M356 168 H470" stroke="var(--accent)" />
      <rect x="36" y="268" width="512" height="104" stroke="currentColor" />
      <text
        x="56"
        y="314"
        fill="currentColor"
        className="font-mono"
        fontSize="22"
      >
        Java
      </text>
      <path d="M160 322 H500" stroke="var(--primary)" />
    </svg>
  );
}
