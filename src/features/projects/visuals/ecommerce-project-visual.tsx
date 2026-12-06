type VisualProps = {
  className?: string;
};

export function EcommerceProjectVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <circle cx="120" cy="210" r="56" stroke="currentColor" />
      <circle cx="320" cy="120" r="48" stroke="var(--accent)" />
      <circle cx="500" cy="230" r="72" stroke="var(--primary)" />
      <path d="M172 186 L276 140" stroke="currentColor" />
      <path d="M364 146 L440 196" stroke="currentColor" />
      <path d="M156 250 L432 250" stroke="currentColor" />
      <circle cx="120" cy="210" r="4" fill="var(--accent)" />
      <circle cx="320" cy="120" r="4" fill="var(--primary)" />
      <circle cx="500" cy="230" r="4" fill="var(--accent)" />
    </svg>
  );
}
