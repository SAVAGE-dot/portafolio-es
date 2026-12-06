import { khipuTicketAreas } from "@/content/capabilities";

type VisualProps = {
  className?: string;
};

const center = { x: 320, y: 210 };

export function KhipuTicketVisual({ className = "" }: VisualProps) {
  const nodes = khipuTicketAreas.map((area, index) => {
    const angle = (index / khipuTicketAreas.length) * Math.PI * 2 - Math.PI / 2;
    return {
      id: area.id,
      count: area.domains.length,
      x: Math.round(center.x + Math.cos(angle) * 210),
      y: Math.round(center.y + Math.sin(angle) * 150),
    };
  });
  const ring = nodes
    .map((node, index) => `${index === 0 ? "M" : "L"}${node.x} ${node.y}`)
    .join(" ");

  return (
    <svg
      viewBox="0 0 640 420"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <path
        d={`${ring} Z`}
        stroke="currentColor"
        strokeDasharray="2 7"
        opacity="0.6"
      />
      {nodes.map((node) => (
        <path
          key={`spoke-${node.id}`}
          d={`M${center.x} ${center.y} L${node.x} ${node.y}`}
          stroke="currentColor"
          opacity="0.45"
        />
      ))}

      <path
        d={`M${center.x - 56} ${center.y - 30} H${center.x + 56} V${center.y - 8} a8 8 0 0 0 0 16 V${center.y + 30} H${center.x - 56} V${center.y + 8} a8 8 0 0 0 0 -16 Z`}
        stroke="var(--accent)"
      />
      <path
        d={`M${center.x - 34} ${center.y - 10} H${center.x + 30} M${center.x - 34} ${center.y + 4} H${center.x + 14}`}
        stroke="currentColor"
      />
      <circle
        cx={center.x + 34}
        cy={center.y + 14}
        r="4"
        fill="var(--primary)"
      />

      {nodes.map((node, index) => {
        const width = 24 + node.count * 10;
        return (
          <g key={node.id}>
            <rect
              x={node.x - width / 2}
              y={node.y - 16}
              width={width}
              height="32"
              stroke={index === 0 ? "var(--accent)" : "currentColor"}
              fill="var(--surface)"
            />
            {Array.from({ length: node.count }, (_, dot) => (
              <circle
                key={dot}
                cx={node.x - width / 2 + 17 + dot * 10}
                cy={node.y}
                r="2.5"
                fill={dot === 0 ? "var(--primary)" : "currentColor"}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
