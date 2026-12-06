type VisualProps = {
  className?: string;
};

export function IntranetVisual({ className = "" }: VisualProps) {
  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <rect x="210" y="110" width="220" height="180" stroke="currentColor" />
      <path d="M210 138 H430" stroke="currentColor" />
      <rect x="226" y="150" width="96" height="56" stroke="var(--accent)" />
      <path
        d="M338 156 H414 M338 172 H400 M338 188 H408 M226 224 H414 M226 240 H380 M226 256 H398"
        stroke="currentColor"
        opacity="0.7"
      />

      <path
        d="M60 92 H162 V146 H110 L92 164 V146 H60 Z"
        stroke="currentColor"
      />
      <path
        d="M92 186 H178 V230 H160 V246 L144 230 H92 Z"
        stroke="var(--primary)"
      />
      <path d="M74 112 H146 M74 126 H128" stroke="currentColor" />

      <rect x="480" y="92" width="44" height="44" stroke="currentColor" />
      <rect x="536" y="92" width="44" height="44" stroke="var(--accent)" />
      <rect x="480" y="148" width="44" height="44" stroke="currentColor" />
      <rect x="536" y="148" width="44" height="44" stroke="currentColor" />

      <rect x="254" y="330" width="132" height="64" stroke="currentColor" />
      <circle cx="286" cy="362" r="16" stroke="currentColor" />
      <path d="M314 352 H370 M314 368 H354" stroke="currentColor" />

      <path
        d="M162 120 H210 M524 192 V220 H430 M320 290 V330"
        stroke="currentColor"
        strokeDasharray="3 6"
      />
      <circle cx="210" cy="120" r="4" fill="var(--accent)" />
      <circle cx="430" cy="220" r="4" fill="var(--primary)" />
      <circle cx="320" cy="330" r="4" fill="var(--accent)" />
    </svg>
  );
}
