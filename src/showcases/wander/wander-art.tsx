import { useId, type ReactNode } from "react";
import type { WanderDestination } from "./wander-content";

/**
 * Original SVG scenes for WANDER: layered landscapes with atmospheric haze,
 * film grain and a vignette, drawn rather than photographed. Colours read CSS
 * variables set by the showcase (time of day) and fall back to a dusk palette,
 * so the gallery can reuse the art without the stylesheet. Depth groups carry
 * `data-depth` for pointer parallax; drifting mist carries `data-drift`.
 */
const FOG = "#C9D3D6";

/** Tints a base colour with the time-of-day colour. */
function tint(hex: string) {
  return `color-mix(in srgb, ${hex}, var(--tint, #f2a65a) var(--tint-amt, 16%))`;
}

function pines(spots: readonly (readonly [number, number])[], baseY: number) {
  return spots
    .map(([x, h]) => {
      const w = h * 0.26;
      return [0, 1, 2]
        .map((tier) => {
          const top = baseY - h + tier * h * 0.22;
          const bottom = baseY - h * (1 - (tier + 1) * 0.36);
          const half = w * (0.55 + tier * 0.28);
          return `M${x - half} ${bottom} L${x} ${top} L${x + half} ${bottom}Z`;
        })
        .join("");
    })
    .join("");
}

function stars(count: number) {
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: count }, () => ({
    x: Math.round(next() * 1600),
    y: Math.round(next() * 430),
    r: 0.8 + next() * 1.6,
  }));
}

const starField = stars(48);

type SceneProps = {
  id: WanderDestination;
  className?: string;
  children?: ReactNode;
};

type LayerProps = { depth: 1 | 2 | 3; children: ReactNode };

function Layer({ depth, children }: LayerProps) {
  return <g data-depth={depth}>{children}</g>;
}

export function WanderScene({ id, className, children }: SceneProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const sky = `sky-${uid}`;
  const haze = `haze-${uid}`;
  const glow = `glow-${uid}`;
  const grain = `grain-${uid}`;
  const vignette = `vig-${uid}`;
  const water = `water-${uid}`;
  const sun =
    id === "bruma"
      ? { x: 1080, y: 400 }
      : id === "ambar"
        ? { x: 420, y: 470 }
        : id === "faro"
          ? { x: 760, y: 470 }
          : { x: 1220, y: 300 };

  return (
    <svg
      className={className}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sky-top, #26324f)" }} />
          <stop
            offset="0.55"
            style={{ stopColor: "var(--sky-mid, #b8627a)" }}
          />
          <stop offset="1" style={{ stopColor: "var(--sky-low, #f2a65a)" }} />
        </linearGradient>
        <linearGradient id={haze} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={FOG} stopOpacity="0" />
          <stop offset="1" stopColor={FOG} stopOpacity="0.5" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#fff3d6" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={water} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            style={{ stopColor: "var(--sky-low, #f2a65a)" }}
            stopOpacity="0.8"
          />
          <stop offset="1" style={{ stopColor: tint("#0c1d25") }} />
        </linearGradient>
        <radialGradient id={vignette} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <filter id={grain} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            seed="4"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>

      <rect width="1600" height="900" fill={`url(#${sky})`} />
      <g data-stars style={{ opacity: "var(--star-op, 0)" }} fill="#fff">
        {starField.map((star) => (
          <circle
            key={`${star.x}-${star.y}`}
            cx={star.x}
            cy={star.y}
            r={star.r}
          />
        ))}
      </g>
      <circle
        data-moon
        cx={sun.x - 260}
        cy="170"
        r="34"
        fill="#f3efe2"
        style={{ opacity: "var(--moon-op, 0)" }}
      />
      <g
        data-sun
        style={{
          transform: "translateY(var(--sun-shift, 0px))",
          opacity: "var(--sun-op, 1)",
        }}
      >
        <circle cx={sun.x} cy={sun.y} r="260" fill={`url(#${glow})`} />
        <circle cx={sun.x} cy={sun.y} r="52" fill="#fff1d0" />
      </g>

      {id === "bruma" ? (
        <>
          <Layer depth={1}>
            <path
              d="M0 560L160 420L300 500L500 340L700 480L880 400L1100 500L1320 380L1600 500V700H0Z"
              style={{ fill: tint("#3b5566") }}
            />
            <rect y="450" width="1600" height="230" fill={`url(#${haze})`} />
          </Layer>
          <Layer depth={2}>
            <path
              d="M0 640L220 520L400 600L640 480L840 610L1060 540L1320 620L1600 540V760H0Z"
              style={{ fill: tint("#274350") }}
            />
            <rect y="560" width="1600" height="210" fill={`url(#${haze})`} />
          </Layer>
          <rect y="690" width="1600" height="210" fill={`url(#${water})`} />
          <g
            stroke="#fff3d6"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M1010 730h140M1040 756h90M1000 784h170M1050 812h70" />
          </g>
          <Layer depth={3}>
            <path
              d="M0 760Q200 720 420 800L520 900H0Z"
              style={{ fill: tint("#0e2128") }}
            />
            <path
              d="M1600 740Q1400 720 1180 810L1100 900H1600Z"
              style={{ fill: tint("#0e2128") }}
            />
            <path
              d={pines(
                [
                  [60, 250],
                  [150, 330],
                  [250, 290],
                  [340, 220],
                  [430, 180],
                ],
                840,
              )}
              style={{ fill: tint("#0b1a20") }}
            />
            <path
              d={pines(
                [
                  [1180, 190],
                  [1290, 260],
                  [1390, 340],
                  [1480, 280],
                  [1560, 230],
                ],
                850,
              )}
              style={{ fill: tint("#0b1a20") }}
            />
          </Layer>
          <g data-drift fill={FOG} opacity="0.18">
            <ellipse cx="500" cy="700" rx="460" ry="26" />
            <ellipse cx="1180" cy="660" rx="380" ry="20" />
          </g>
        </>
      ) : null}

      {id === "ambar" ? (
        <>
          <Layer depth={1}>
            <path
              d="M0 600Q300 500 640 590T1300 560T1600 600V900H0Z"
              style={{ fill: tint("#b4683b") }}
            />
            <g style={{ fill: tint("#2a140b") }}>
              <circle cx="880" cy="566" r="3" />
              <circle cx="900" cy="565" r="3" />
              <circle cx="921" cy="567" r="3" />
              <circle cx="942" cy="568" r="3" />
              <rect x="868" y="560" width="86" height="1.6" />
            </g>
            <rect y="520" width="1600" height="150" fill={`url(#${haze})`} />
          </Layer>
          <Layer depth={2}>
            <path
              d="M0 700Q400 560 800 690T1600 640V900H0Z"
              style={{ fill: tint("#8c4a29") }}
            />
            <path
              d="M0 700Q400 560 800 690T1600 640"
              stroke="#ffd7a1"
              strokeOpacity="0.55"
              strokeWidth="3"
            />
          </Layer>
          <Layer depth={3}>
            <path
              d="M0 800Q500 690 1000 790T1600 760V900H0Z"
              style={{ fill: tint("#5a2d1b") }}
            />
            <path
              d="M0 800Q500 690 1000 790T1600 760"
              stroke="#f4b676"
              strokeOpacity="0.4"
              strokeWidth="3"
            />
          </Layer>
          <g
            data-drift
            stroke="#fff3d6"
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M200 640h160M520 700h220M1020 620h180M1260 690h140" />
          </g>
        </>
      ) : null}

      {id === "faro" ? (
        <>
          <Layer depth={1}>
            <path
              d="M880 570Q1000 500 1120 570Z"
              style={{ fill: tint("#35505a") }}
            />
            <rect y="520" width="1600" height="90" fill={`url(#${haze})`} />
          </Layer>
          <rect y="565" width="1600" height="335" fill={`url(#${water})`} />
          <g
            stroke="#fff3d6"
            strokeOpacity="0.5"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M700 600h120M680 630h160M720 660h90M660 700h200M700 740h110" />
          </g>
          <Layer depth={2}>
            <g data-beam fill="#ffe2a8" opacity="0.2">
              <path d="M256 322L1500 230V420Z" />
            </g>
            <path
              d="M0 520L260 500L430 610L520 900H0Z"
              style={{ fill: tint("#1b2a30") }}
            />
            <path d="M228 504L238 336H274L284 504Z" fill="#ece4d4" />
            <path
              d="M233 440h46L281 470h-50ZM236 380h38l1 24h-40Z"
              fill="#b8432a"
            />
            <rect x="232" y="318" width="48" height="18" fill="#232f36" />
            <circle cx="256" cy="327" r="9" fill="#ffd98a" />
            <path d="M228 318L256 292L284 318Z" fill="#232f36" />
          </Layer>
          <Layer depth={3}>
            <path
              d="M1600 900V740L1520 700L1460 800L1380 760L1290 900Z"
              style={{ fill: tint("#0f1c22") }}
            />
            <path
              d="M0 860Q200 830 400 860T800 860T1200 860T1600 850V900H0Z"
              style={{ fill: tint("#0a161b") }}
            />
          </Layer>
        </>
      ) : null}

      {id === "cima" ? (
        <>
          <Layer depth={1}>
            <path
              d="M0 600L200 380L340 520L560 260L760 500L980 330L1200 520L1420 360L1600 500V700H0Z"
              style={{ fill: tint("#4a6075") }}
            />
            <path
              d="M560 260L500 345L542 326L562 356L592 328L634 348ZM200 380L160 440L196 428L214 450L240 430Z"
              fill="#eef3f6"
              opacity="0.85"
            />
            <path
              d="M980 330L930 400L970 386L988 410L1018 388L1050 404ZM1420 360L1380 420L1414 408L1430 430L1456 410Z"
              fill="#eef3f6"
              opacity="0.8"
            />
            <rect y="470" width="1600" height="240" fill={`url(#${haze})`} />
          </Layer>
          <Layer depth={2}>
            <path
              d="M0 700L180 580L330 650L560 540L760 660L1000 580L1240 670L1440 600L1600 660V800H0Z"
              style={{ fill: tint("#2a3f4d") }}
            />
            <rect y="620" width="1600" height="180" fill={`url(#${haze})`} />
          </Layer>
          <Layer depth={3}>
            <path
              d="M0 800Q300 770 700 800T1600 790V900H0Z"
              style={{ fill: tint("#0f1d25") }}
            />
            <path
              d={pines(
                [
                  [70, 300],
                  [170, 380],
                  [280, 320],
                  [370, 250],
                ],
                880,
              )}
              style={{ fill: tint("#0a151b") }}
            />
            <path
              d={pines(
                [
                  [1240, 240],
                  [1340, 330],
                  [1440, 400],
                  [1540, 300],
                ],
                890,
              )}
              style={{ fill: tint("#0a151b") }}
            />
            <circle
              data-lamp
              cx="820"
              cy="800"
              r="80"
              fill="#ffb55e"
              opacity="0.28"
            />
            <path d="M776 840L820 760L864 840Z" fill="#f0cf93" />
            <path d="M808 840L820 800L832 840Z" fill="#8f4a23" />
          </Layer>
        </>
      ) : null}

      <rect width="1600" height="900" fill={`url(#${vignette})`} />
      <rect
        width="1600"
        height="900"
        filter={`url(#${grain})`}
        opacity="0.12"
        style={{ mixBlendMode: "overlay" }}
      />
      {children}
    </svg>
  );
}

type HeroArtProps = { className?: string };

/** Gallery thumbnail: an alpine scene with cinema bars and a wordmark. */
export function WanderHeroArt({ className }: HeroArtProps) {
  return (
    <WanderScene id="cima" className={className}>
      <rect width="1600" height="90" fill="#05080A" />
      <rect y="810" width="1600" height="90" fill="#05080A" />
      <text
        x="800"
        y="500"
        textAnchor="middle"
        fill="#F4F1EA"
        fontFamily="serif"
        fontStyle="italic"
        fontSize="170"
        opacity="0.92"
      >
        Wander
      </text>
    </WanderScene>
  );
}
