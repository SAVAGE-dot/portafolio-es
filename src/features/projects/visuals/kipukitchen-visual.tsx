type VisualProps = {
  className?: string;
};

const tables = [
  { x: 74, y: 118 },
  { x: 128, y: 118 },
  { x: 182, y: 118 },
  { x: 74, y: 172 },
  { x: 128, y: 172 },
  { x: 182, y: 172 },
];

const bars = [44, 70, 52, 86, 64, 96];

export function KipuKitchenVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <circle
        cx="340"
        cy="200"
        r="150"
        stroke="currentColor"
        strokeDasharray="2 8"
        opacity="0.5"
      />

      <rect x="40" y="70" width="230" height="168" stroke="currentColor" />
      <path d="M40 94 H270" stroke="currentColor" />
      <circle cx="54" cy="82" r="3" fill="var(--primary)" />
      <circle cx="66" cy="82" r="3" stroke="currentColor" />
      {tables.map((table, index) => (
        <rect
          key={`${table.x}-${table.y}`}
          x={table.x - 16}
          y={table.y - 16}
          width="32"
          height="32"
          rx={index % 2 === 0 ? 16 : 2}
          stroke={index === 1 ? "var(--accent)" : "currentColor"}
        />
      ))}
      <path d="M230 112 V214" stroke="currentColor" opacity="0.6" />

      <rect
        x="470"
        y="56"
        width="116"
        height="214"
        rx="16"
        stroke="currentColor"
      />
      <path d="M512 70 H544" stroke="currentColor" />
      <path
        d="M490 102 H566 M490 124 H550 M490 146 H560"
        stroke="currentColor"
        opacity="0.7"
      />
      <rect x="500" y="172" width="56" height="56" stroke="var(--accent)" />
      <path
        d="M510 182 H522 V194 H510 Z M534 182 H546 V194 H534 Z M510 206 H522 V218 H510 Z M534 206 H546 M540 212 V218"
        stroke="var(--accent)"
      />

      <rect x="196" y="282" width="268" height="112" stroke="currentColor" />
      <path d="M196 302 H464" stroke="currentColor" />
      <rect x="208" y="288" width="54" height="8" stroke="currentColor" />
      {bars.map((height, index) => (
        <rect
          key={height}
          x={224 + index * 38}
          y={386 - height * 0.8}
          width="18"
          height={height * 0.8}
          stroke={index === 5 ? "var(--accent)" : "currentColor"}
        />
      ))}

      <circle cx="340" cy="200" r="40" stroke="var(--accent)" />
      <circle cx="340" cy="200" r="20" stroke="currentColor" />
      <circle cx="340" cy="200" r="4" fill="var(--primary)" />

      <path
        d="M318 120 H362 V160 L355 154 L348 160 L340 154 L333 160 L326 154 L318 160 Z"
        stroke="currentColor"
      />
      <path d="M326 132 H354 M326 142 H346" stroke="currentColor" />

      <rect x="392" y="196" width="30" height="22" stroke="currentColor" />
      <rect x="404" y="174" width="30" height="22" stroke="currentColor" />
      <rect x="416" y="196" width="30" height="22" stroke="var(--primary)" />

      <circle cx="270" cy="154" r="4" fill="var(--accent)" />
      <circle cx="470" cy="160" r="4" fill="var(--primary)" />
      <circle cx="330" cy="282" r="4" fill="var(--accent)" />
    </svg>
  );
}
