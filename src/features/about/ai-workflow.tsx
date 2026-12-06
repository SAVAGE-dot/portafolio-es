import { getTranslations } from "next-intl/server";

const steps = [
  "requirements",
  "implementation",
  "review",
  "testing",
  "delivery",
] as const;

export async function AiWorkflow() {
  const t = await getTranslations("About");

  return (
    <figure aria-labelledby="ai-workflow-title" className="min-w-0">
      <h4
        id="ai-workflow-title"
        className="font-mono text-label text-muted uppercase"
      >
        {t("workflowTitle")}
      </h4>
      <ol
        data-ai-workflow
        className="ai-workflow mt-5 grid gap-4 md:grid-cols-5 md:gap-3"
      >
        {steps.map((step, index) => (
          <li
            key={step}
            data-workflow-step={step}
            className="ai-workflow-step relative flex gap-4 md:flex-col md:gap-3"
          >
            <span
              aria-hidden="true"
              className="relative z-[1] grid size-8 shrink-0 place-items-center rounded-full border border-primary bg-background font-mono text-label text-accent"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="text-body-sm text-foreground">
                {t(`workflow.${step}.title`)}
              </span>
              <span className="text-body-sm text-muted">
                {t(`workflow.${step}.body`)}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-5 max-w-[60ch] border-l border-primary pl-4 text-body-sm text-secondary">
        {t("workflowNote")}
      </figcaption>
    </figure>
  );
}
