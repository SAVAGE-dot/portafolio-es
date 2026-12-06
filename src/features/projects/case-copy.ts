import type { getTranslations } from "next-intl/server";
import type {
  IndependentSlug,
  ProfessionalSlug,
  ProjectEntry,
} from "@/content/projects";

type Cases = Awaited<ReturnType<typeof getTranslations<"Cases">>>;
type Projects = Awaited<ReturnType<typeof getTranslations<"Projects">>>;
type Products = Awaited<ReturnType<typeof getTranslations<"Products">>>;

export type ProjectCopy = {
  cases: Cases;
  projects: Projects;
  products: Products;
};

export function productType(t: Products, slug: IndependentSlug) {
  return t(`${slug}.type`);
}

export function productSummary(t: Products, slug: IndependentSlug) {
  return t(`${slug}.summary`);
}

export function projectTitle(copy: ProjectCopy, project: ProjectEntry) {
  switch (project.category) {
    case "personal":
    case "independent":
      return project.name;
    default:
      return caseTitle(copy.cases, project.slug);
  }
}

export function projectSummary(copy: ProjectCopy, project: ProjectEntry) {
  switch (project.category) {
    case "personal":
      return copy.projects("summary");
    case "independent":
      return productSummary(copy.products, project.slug);
    default:
      return caseSummary(copy.cases, project.slug);
  }
}

export function caseTitle(t: Cases, slug: ProfessionalSlug) {
  switch (slug) {
    case "enterprise-erp":
      return t("enterprise-erp.title");
    case "document-management":
      return t("document-management.title");
    case "legacy-modernization":
      return t("legacy-modernization.title");
    case "corporate-intranet":
      return t("corporate-intranet.title");
    case "enterprise-help-desk":
      return t("enterprise-help-desk.title");
    case "pos-billing":
      return t("pos-billing.title");
    case "ecommerce-platforms":
      return t("ecommerce-platforms.title");
    default: {
      const unhandled: never = slug;
      return unhandled;
    }
  }
}

export function caseSummary(t: Cases, slug: ProfessionalSlug) {
  switch (slug) {
    case "enterprise-erp":
      return t("enterprise-erp.summary");
    case "document-management":
      return t("document-management.summary");
    case "legacy-modernization":
      return t("legacy-modernization.summary");
    case "corporate-intranet":
      return t("corporate-intranet.summary");
    case "enterprise-help-desk":
      return t("enterprise-help-desk.summary");
    case "pos-billing":
      return t("pos-billing.summary");
    case "ecommerce-platforms":
      return t("ecommerce-platforms.summary");
    default: {
      const unhandled: never = slug;
      return unhandled;
    }
  }
}

export function caseCategory(t: Cases, slug: ProfessionalSlug) {
  switch (slug) {
    case "enterprise-erp":
      return t("enterprise-erp.category");
    case "document-management":
      return t("document-management.category");
    case "legacy-modernization":
      return t("legacy-modernization.category");
    case "corporate-intranet":
      return t("corporate-intranet.category");
    case "enterprise-help-desk":
      return t("enterprise-help-desk.category");
    case "pos-billing":
      return t("pos-billing.category");
    case "ecommerce-platforms":
      return t("ecommerce-platforms.category");
    default: {
      const unhandled: never = slug;
      return unhandled;
    }
  }
}

export function caseChallenge(t: Cases, slug: ProfessionalSlug) {
  switch (slug) {
    case "enterprise-erp":
      return t("enterprise-erp.challenge");
    case "document-management":
      return t("document-management.challenge");
    case "legacy-modernization":
      return t("legacy-modernization.challenge");
    case "corporate-intranet":
      return t("corporate-intranet.challenge");
    case "enterprise-help-desk":
      return t("enterprise-help-desk.challenge");
    case "pos-billing":
      return t("pos-billing.challenge");
    case "ecommerce-platforms":
      return t("ecommerce-platforms.challenge");
    default: {
      const unhandled: never = slug;
      return unhandled;
    }
  }
}
