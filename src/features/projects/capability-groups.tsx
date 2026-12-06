export type CapabilityGroup = {
  id: string;
  title: string;
  items: readonly { id: string; label: string; number?: string }[];
};

type CapabilityGroupsProps = {
  groups: readonly CapabilityGroup[];
  scope: string;
  className?: string;
};

export function CapabilityGroups({
  groups,
  scope,
  className = "",
}: CapabilityGroupsProps) {
  return (
    <div className={`grid gap-4 md:grid-cols-2 ${className}`}>
      {groups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={`${scope}-${group.id}`}
          data-capability-group={group.id}
          className="border border-border bg-background p-5 sm:p-6"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h3
              id={`${scope}-${group.id}`}
              className="font-display text-heading-3"
            >
              {group.title}
            </h3>
            <span className="font-mono text-label text-muted">
              {String(group.items.length).padStart(2, "0")}
            </span>
          </div>
          <ul className="mt-4 flex flex-col gap-2">
            {group.items.map((item) => (
              <li
                key={item.id}
                data-capability
                className="flex gap-3 border-l border-border pl-3 text-body-sm text-secondary"
              >
                {item.number ? (
                  <span className="shrink-0 font-mono text-label leading-[inherit] text-accent">
                    {item.number}
                  </span>
                ) : null}
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
