import { getTranslations } from "next-intl/server";
import { skillGroups, type SkillGroupId } from "@/content/skills";

const groupLayout: Record<SkillGroupId, string> = {
  backend: "lg:col-span-7",
  frontend: "lg:col-span-5",
  mobile: "lg:col-span-4",
  databases: "lg:col-span-4",
  cloud: "lg:col-span-4",
  engineering: "lg:col-span-5",
  ai: "lg:col-span-7",
};

function skillLabel(
  t: Awaited<ReturnType<typeof getTranslations<"Skills">>>,
  item: string,
) {
  switch (item) {
    case "architecture":
      return t("architectureLabel");
    case "performance":
      return t("performanceLabel");
    case "database":
      return t("databaseLabel");
    case "agents":
      return t("agentsLabel");
    case "context":
      return t("contextLabel");
    case "prompting":
      return t("promptingLabel");
    case "testing":
      return t("testingLabel");
    case "review":
      return t("reviewLabel");
    case "documentation":
      return t("documentationLabel");
    default:
      return item;
  }
}

export async function SkillsList() {
  const t = await getTranslations("Skills");

  return (
    <div className="skills-map mt-10">
      <DomainDiagram
        note={t("diagramNote")}
        ids={skillGroups.map((group) => group.id)}
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-12">
        {skillGroups.map((group, index) => (
          <section
            key={group.id}
            aria-labelledby={`skill-${group.id}`}
            data-skill-group={group.id}
            className={`skill-group border-t border-border pt-6 ${groupLayout[group.id]}`}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3
                id={`skill-${group.id}`}
                className="font-display text-heading-3"
              >
                {t(group.id)}
              </h3>
              <p className="skill-index font-mono text-label text-muted">
                {String(index + 1).padStart(2, "0")}
              </p>
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-2">
              {group.items.map((item) => (
                <li key={item} className="text-body text-secondary">
                  {skillLabel(t, item)}
                </li>
              ))}
            </ul>
            {group.id === "ai" ? (
              <p className="mt-4 text-body-sm text-muted">{t("aiNote")}</p>
            ) : null}
          </section>
        ))}
      </div>
    </div>
  );
}

function DomainDiagram({
  note,
  ids,
}: {
  note: string;
  ids: readonly SkillGroupId[];
}) {
  const step = ids.length > 1 ? 504 / (ids.length - 1) : 0;
  const nodes = ids.map((id, index) => ({
    id,
    x: Math.round(48 + index * step),
    y: index % 2 === 0 ? 78 : 36,
  }));
  const rail = nodes
    .map((node, index) => `${index === 0 ? "M" : "L"}${node.x} ${node.y}`)
    .join(" ");

  return (
    <figure>
      <svg
        viewBox="0 0 600 132"
        className="h-24 w-full overflow-visible text-foreground sm:h-28"
        aria-hidden="true"
        focusable="false"
        fill="none"
      >
        <path
          data-skill-rail
          d={rail}
          pathLength={1}
          strokeDasharray="1 1"
          className="skill-rail"
          stroke="currentColor"
        />
        {nodes.map((node, index) => (
          <g key={node.id} data-skill-node={node.id} className="skill-node">
            <circle
              cx={node.x}
              cy={node.y}
              r="18"
              className="skill-node-ring"
              stroke="currentColor"
            />
            <circle
              cx={node.x}
              cy={node.y}
              r="3"
              className="skill-node-core"
              fill="var(--accent)"
            />
            <text
              x={node.x}
              y={node.y + (index % 2 === 0 ? 38 : -28)}
              textAnchor="middle"
              className="skill-node-label fill-current font-mono text-[11px]"
            >
              {String(index + 1).padStart(2, "0")}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="max-w-[52ch] text-body-sm text-muted">
        {note}
      </figcaption>
    </figure>
  );
}
