import { getLocale, getTranslations } from "next-intl/server";
import { experience, type ExperienceId } from "@/content/experience";
import { projectsForExperience } from "@/content/projects";
import { Link } from "@/i18n/navigation";
import { formatMonth } from "@/lib/format-month";
import { caseTitle } from "@/features/projects/case-copy";

function highlightsFor(
  t: Awaited<ReturnType<typeof getTranslations<"Experience">>>,
  id: ExperienceId,
): readonly string[] {
  switch (id) {
    case "castillo-de-chancay":
      return [
        t("castillo-de-chancay.lifecycle"),
        t("castillo-de-chancay.supervision"),
        t("castillo-de-chancay.erp"),
        t("castillo-de-chancay.documents"),
        t("castillo-de-chancay.pos"),
        t("castillo-de-chancay.inventory"),
      ];
    case "retail-consulting":
      return [
        t("retail-consulting.nodeMigration"),
        t("retail-consulting.processingSpeed"),
        t("retail-consulting.javaRefactor"),
        t("retail-consulting.apiLatency"),
        t("retail-consulting.android"),
        t("retail-consulting.businessLogic"),
        t("retail-consulting.stability"),
      ];
    case "peval-group":
      return [
        t("peval-group.documents"),
        t("peval-group.records"),
        t("peval-group.api"),
        t("peval-group.sql"),
        t("peval-group.queryTime"),
        t("peval-group.solid"),
      ];
    case "grupo-kong":
      return [
        t("grupo-kong.ecommerce"),
        t("grupo-kong.transactions"),
        t("grupo-kong.payments"),
        t("grupo-kong.conversion"),
        t("grupo-kong.docker"),
        t("grupo-kong.deployments"),
        t("grupo-kong.intranet"),
        t("grupo-kong.helpDesk"),
      ];
    default: {
      const unhandled: never = id;
      return unhandled;
    }
  }
}

export async function ExperienceList() {
  const t = await getTranslations("Experience");
  const roles = await getTranslations("Roles");
  const cases = await getTranslations("Cases");
  const common = await getTranslations("Common");
  const locale = await getLocale();

  return (
    <ol className="experience-timeline relative mt-10 border-b border-border lg:pl-10">
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 hidden h-full w-px bg-border lg:block"
      />
      <span
        aria-hidden="true"
        data-timeline-progress
        className="timeline-progress absolute top-0 left-0 hidden h-full w-px lg:block"
      />
      {experience.map((entry) => {
        const endLabel = entry.end
          ? formatMonth(entry.end, locale)
          : common("present");
        const linked = projectsForExperience(entry.id);
        const technologies = [
          ...new Set([
            ...linked.flatMap((project) => [...project.technologies]),
            ...entry.additionalTechnologies,
          ]),
        ];

        return (
          <li
            key={entry.id}
            data-experience-entry
            className="relative grid gap-4 border-t border-border py-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-12"
          >
            <span
              aria-hidden="true"
              className="timeline-node absolute top-9 -left-10 hidden size-2.5 -translate-x-1/2 rounded-full border border-primary bg-background lg:block"
            />
            <p className="font-mono text-label text-muted uppercase">
              {formatMonth(entry.start, locale)} — {endLabel}
            </p>
            <div>
              <h3 className="font-display text-heading-3">
                {entry.organization}
              </h3>
              <p className="mt-2 text-body text-accent">
                {roles(entry.roleId)}
              </p>
              {technologies.length > 0 ? (
                <p className="mt-3 font-mono text-caption text-muted uppercase">
                  {technologies.join(" · ")}
                </p>
              ) : null}
              <ul className="mt-5 flex flex-col gap-2.5 text-body-sm text-secondary">
                {highlightsFor(t, entry.id).map((highlight) => (
                  <li key={highlight} className="border-l border-border pl-4">
                    {highlight}
                  </li>
                ))}
              </ul>
              {linked.length > 0 ? (
                <ul className="mt-5 flex flex-col gap-2">
                  {linked.map((project) => (
                    <li key={project.slug}>
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex min-h-11 items-center font-mono text-label text-accent uppercase"
                      >
                        {caseTitle(cases, project.slug)}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
