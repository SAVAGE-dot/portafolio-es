import type { IndependentSlug, ProfessionalSlug } from "@/content/projects";
import { DocumentManagementVisual } from "./document-management-visual";
import { EcommerceProjectVisual } from "./ecommerce-project-visual";
import { ErpProjectVisual } from "./erp-project-visual";
import { HelpDeskVisual } from "./help-desk-visual";
import { IntranetVisual } from "./intranet-visual";
import { KhipuTicketVisual } from "./khiputicket-visual";
import { KipuKitchenVisual } from "./kipukitchen-visual";
import { LegacyModernizationVisual } from "./legacy-modernization-visual";
import { PosBillingVisual } from "./pos-billing-visual";

type ProjectVisualProps = {
  slug: ProfessionalSlug | IndependentSlug;
  className?: string;
};

export function ProjectVisual({ slug, className }: ProjectVisualProps) {
  switch (slug) {
    case "kipukitchen":
      return <KipuKitchenVisual className={className} />;
    case "khiputicket":
      return <KhipuTicketVisual className={className} />;
    case "enterprise-erp":
      return <ErpProjectVisual className={className} />;
    case "document-management":
      return <DocumentManagementVisual className={className} />;
    case "legacy-modernization":
      return <LegacyModernizationVisual className={className} />;
    case "corporate-intranet":
      return <IntranetVisual className={className} />;
    case "enterprise-help-desk":
      return <HelpDeskVisual className={className} />;
    case "pos-billing":
      return <PosBillingVisual className={className} />;
    case "ecommerce-platforms":
      return <EcommerceProjectVisual className={className} />;
    default: {
      const unhandled: never = slug;
      return unhandled;
    }
  }
}
