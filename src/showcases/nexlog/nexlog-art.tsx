import Image from "next/image";
import { nexlogPhoto } from "./nexlog-content";

/**
 * Gallery preview for NEXLOG: the container terminal photograph (CC0) under a
 * hazard stripe, with a route drawn over it. It imports no stylesheet so the
 * gallery can reuse it; layout is inline for that reason.
 */
type NexlogHeroArtProps = { className?: string };

export function NexlogHeroArt({ className }: NexlogHeroArtProps) {
  const aerial = nexlogPhoto("aerial");

  return (
    <div
      className={className}
      aria-hidden="true"
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#14181c",
      }}
    >
      <Image
        src={aerial.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 45vw, 100vw"
        style={{ objectFit: "cover", filter: "saturate(0.8) contrast(1.05)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(120deg, rgba(20,24,28,0.82) 0%, rgba(20,24,28,0.15) 70%)",
        }}
      />
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        focusable="false"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      >
        <path
          d="M52 232 Q150 120 232 170 T352 70"
          stroke="#ff5a1f"
          strokeWidth="4"
          strokeDasharray="14 8"
          strokeLinecap="round"
        />
        {[
          [52, 232],
          [232, 170],
          [352, 70],
        ].map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={x - 9}
            y={y - 9}
            width="18"
            height="18"
            fill="#ff5a1f"
            stroke="#14181c"
            strokeWidth="3"
          />
        ))}
        <text
          x="22"
          y="52"
          fill="#f4f1ea"
          fontSize="40"
          fontWeight="900"
          fontFamily="Impact, 'Arial Narrow', sans-serif"
          letterSpacing="2"
        >
          NEXLOG
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "14px",
          background:
            "repeating-linear-gradient(135deg, #ffc20e 0 14px, #14181c 14px 28px)",
        }}
      />
    </div>
  );
}
