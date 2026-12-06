type VisualProps = {
  className?: string;
};

export function DocumentManagementVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <path d="M150 320 V96 H340 L410 166 V320 Z" stroke="currentColor" />
      <path d="M340 96 V166 H410" stroke="currentColor" />
      <path
        d="M190 210 H310 M190 242 H280 M190 274 H250"
        stroke="var(--accent)"
      />
      <path d="M210 348 V124 H400 L470 194 V348 Z" stroke="currentColor" />
      <path d="M400 124 V194 H470" stroke="currentColor" />
      <path d="M270 376 V152 H460 L530 222 V376 Z" stroke="var(--primary)" />
      <path d="M460 152 V222 H530" stroke="var(--primary)" />
    </svg>
  );
}
