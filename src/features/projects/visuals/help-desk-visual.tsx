type VisualProps = {
  className?: string;
};

const channels = [70, 124, 178, 232, 286, 340];
const agents = [124, 210, 296];

export function HelpDeskVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      {channels.map((y, index) => (
        <g key={y}>
          <circle
            cx="72"
            cy={y}
            r="14"
            stroke={index === 2 ? "var(--accent)" : "currentColor"}
          />
          <path
            d={`M86 ${y} C170 ${y} 170 210 236 210`}
            stroke="currentColor"
            opacity="0.5"
          />
        </g>
      ))}

      <rect x="264" y="150" width="140" height="120" stroke="currentColor" />
      <rect x="252" y="162" width="140" height="120" stroke="currentColor" />
      <rect
        x="240"
        y="174"
        width="140"
        height="120"
        stroke="var(--accent)"
        fill="var(--surface)"
      />
      <path
        d="M256 198 H352 M256 214 H336 M256 230 H344 M256 262 H300"
        stroke="currentColor"
      />
      <circle cx="356" cy="262" r="4" fill="var(--primary)" />

      {agents.map((y) => (
        <g key={y}>
          <path
            d={`M404 222 C450 222 450 ${y} 494 ${y}`}
            stroke="currentColor"
          />
          <circle cx="512" cy={y} r="18" stroke="currentColor" />
          <circle cx="512" cy={y - 5} r="5" stroke="currentColor" />
          <path
            d={`M502 ${y + 10} C504 ${y + 2} 520 ${y + 2} 522 ${y + 10}`}
            stroke="currentColor"
          />
        </g>
      ))}

      <circle cx="560" cy="360" r="30" stroke="currentColor" />
      <path d="M560 330 A30 30 0 0 1 588 370" stroke="var(--accent)" />
      <path d="M560 360 V342 M560 360 L572 366" stroke="currentColor" />
    </svg>
  );
}
