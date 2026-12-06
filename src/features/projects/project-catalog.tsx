"use client";

import { useState, type ReactNode } from "react";
import type { ProjectKind } from "@/content/projects";

type ProjectGroup = "all" | ProjectKind;

type ProjectCatalogProps = {
  label: string;
  names: Record<ProjectGroup, string>;
  children: ReactNode;
};

const groups = [
  "all",
  "professional",
  "independent",
  "personal",
] as const satisfies readonly ProjectGroup[];

export function ProjectCatalog({
  label,
  names,
  children,
}: ProjectCatalogProps) {
  const [group, setGroup] = useState<ProjectGroup>("all");

  return (
    <div data-project-catalog data-group={group}>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {groups.map((entry) => (
          <button
            key={entry}
            type="button"
            aria-pressed={group === entry}
            className="min-h-11 border border-border px-4 font-mono text-label uppercase aria-pressed:border-primary aria-pressed:text-foreground text-secondary"
            onClick={() => setGroup(entry)}
          >
            {names[entry]}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
