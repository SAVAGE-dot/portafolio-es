import { getTranslations } from "next-intl/server";
import {
  domainNumber,
  khipuTicketAreas,
  khipuTicketDomains,
} from "@/content/capabilities";
import { CapabilityGroups } from "./capability-groups";

export async function KhipuTicketSections() {
  const t = await getTranslations("Products.khiputicket");
  const areas = khipuTicketAreas.map((area) => ({
    id: area.id,
    title: t(`areas.${area.id}`),
    items: area.domains.map((id) => ({
      id,
      label: t(`domains.${id}`),
      number: domainNumber(khipuTicketDomains, id),
    })),
  }));

  return (
    <section aria-labelledby="product-areas">
      <h2 id="product-areas" className="font-display text-heading-2">
        {t("areasTitle")}
      </h2>
      <p className="mt-4 max-w-[62ch] text-body text-secondary">
        {t("areasIntro")}
      </p>
      <ol className="mt-6 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
        {areas.map((area) => (
          <li key={area.id} className="bg-background p-4">
            <a
              href={`#area-${area.id}`}
              className="flex min-h-11 flex-col gap-2 hover:text-accent"
            >
              <span className="font-display text-heading-2">
                {String(area.items.length).padStart(2, "0")}
              </span>
              <span className="text-body-sm text-secondary">{area.title}</span>
            </a>
          </li>
        ))}
      </ol>
      <CapabilityGroups groups={areas} scope="area" className="mt-6" />
      <p className="mt-6 max-w-[62ch] text-body-sm text-muted">
        {t("frameworkNote")}
      </p>
    </section>
  );
}
