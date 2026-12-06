import { getTranslations } from "next-intl/server";
import {
  kipuKitchenGroups,
  kipuKitchenPlatforms,
  type KipuKitchenGroup,
} from "@/content/capabilities";
import { CapabilityGroups } from "./capability-groups";

const dedicatedGroups: readonly KipuKitchenGroup[] = ["security", "mobile"];

export async function KipuKitchenSections() {
  const t = await getTranslations("Products.kipukitchen");
  const products = await getTranslations("Products");
  const groups = kipuKitchenGroups.map((group) => ({
    id: group.id,
    title: t(`groups.${group.id}`),
    items: group.domains.map((id) => ({ id, label: t(`features.${id}`) })),
  }));
  const operational = groups.filter(
    (group) => !dedicatedGroups.includes(group.id),
  );
  const security = groups.find((group) => group.id === "security");
  const mobile = groups.find((group) => group.id === "mobile");

  return (
    <>
      <section aria-labelledby="product-ecosystem">
        <h2 id="product-ecosystem" className="font-display text-heading-2">
          {t("ecosystemTitle")}
        </h2>
        <p className="mt-4 max-w-[62ch] text-body text-secondary">
          {t("ecosystemIntro")}
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {kipuKitchenPlatforms.map((platform) => (
            <li
              key={platform.id}
              data-platform={platform.id}
              className="border border-border p-5"
            >
              <p className="font-mono text-label text-muted uppercase">
                {t(`platformNames.${platform.id}`)}
              </p>
              <p className="mt-3 font-display text-heading-2">
                {platform.technology}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="product-domains">
        <h2 id="product-domains" className="font-display text-heading-2">
          {products("domainsTitle")}
        </h2>
        <p className="mt-4 max-w-[62ch] text-body text-secondary">
          {t("domainsIntro")}
        </p>
        <CapabilityGroups
          groups={operational}
          scope="domain"
          className="mt-6"
        />
      </section>

      {security ? (
        <FeatureSection
          id="product-security"
          title={security.title}
          intro={t("securityIntro")}
          items={security.items}
        />
      ) : null}

      {mobile ? (
        <FeatureSection
          id="product-mobile"
          title={mobile.title}
          intro={t("mobileIntro")}
          items={mobile.items}
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <section
          aria-labelledby="product-invoicing"
          className="border border-border p-6"
        >
          <h2 id="product-invoicing" className="font-display text-heading-3">
            {t("invoicingTitle")}
          </h2>
          <p className="mt-3 text-body-sm text-secondary">
            {t("invoicingBody")}
          </p>
        </section>
        <section
          aria-labelledby="product-payments"
          data-payments-status="sandbox"
          className="border border-border p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="product-payments" className="font-display text-heading-3">
              {t("paymentsTitle")}
            </h2>
            <span className="border border-border px-2 py-1 font-mono text-label text-accent uppercase">
              {t("paymentsStatus")}
            </span>
          </div>
          <p className="mt-3 text-body-sm text-secondary">
            {t("paymentsBody")}
          </p>
        </section>
      </div>
    </>
  );
}

function FeatureSection({
  id,
  title,
  intro,
  items,
}: {
  id: string;
  title: string;
  intro: string;
  items: readonly { id: string; label: string }[];
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-heading-2">
        {title}
      </h2>
      <p className="mt-4 max-w-[62ch] text-body text-secondary">{intro}</p>
      <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.id}
            data-capability
            className="border-l border-primary pl-3 text-body-sm text-secondary"
          >
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
