"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  contactLimits,
  contactTopics,
  initialContactState,
  type ContactField,
} from "@/lib/contact/schema";
import { submitContact } from "./actions";

const fieldClass =
  "block w-full min-h-11 rounded-md border border-border bg-surface px-3 py-2 text-body text-foreground placeholder:text-muted transition-colors duration-200 hover:border-primary focus-visible:border-primary aria-[invalid=true]:border-danger";

/**
 * Contact form. It posts to a Server Action, so it also works with JavaScript
 * off; the script only adds the render stamp, the pending state and focus
 * handling. Validation, spam checks, limits and the mail itself are server-side.
 */
export function ContactForm() {
  const t = useTranslations("Contact.form");
  const locale = useLocale();
  const [state, action, pending] = useActionState(
    submitContact,
    initialContactState,
  );
  const stamp = useRef<HTMLInputElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (stamp.current) stamp.current.value = String(Date.now());
  }, [state]);

  useEffect(() => {
    if (state.status === "invalid") {
      summary.current?.focus();
    } else if (state.status !== "idle") {
      status.current?.focus();
    }
  }, [state]);

  const errors = state.fieldErrors ?? {};
  const failed = Object.keys(errors) as ContactField[];
  const describe = (field: ContactField, extra?: string) =>
    [errors[field] ? `contact-${field}-error` : null, extra]
      .filter(Boolean)
      .join(" ") || undefined;
  const values = state.values;

  return (
    <form
      action={action}
      noValidate
      aria-labelledby="contact-form-title"
      className="flex flex-col gap-5"
    >
      <div>
        <h2
          id="contact-form-title"
          className="font-display text-heading-2 text-balance"
        >
          {t("title")}
        </h2>
        <p className="mt-2 max-w-[60ch] text-body-sm text-secondary">
          {t("intro")}
        </p>
      </div>

      {state.status === "invalid" && failed.length > 0 ? (
        <div
          ref={summary}
          tabIndex={-1}
          role="alert"
          className="border border-danger p-4 text-body-sm"
        >
          <p className="font-medium">{t("errorsTitle")}</p>
          <ul className="mt-2 list-disc pl-5">
            {failed.map((field) => (
              <li key={field}>
                <a
                  href={`#contact-${field}`}
                  className="link-underline text-danger"
                >
                  {t(field)}: {t(`errors.${errors[field] ?? "invalid"}`)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <Field id="contact-name" label={t("name")} error={errors.name}>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={contactLimits.nameMax * 2}
          required
          defaultValue={values?.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describe("name")}
          className={fieldClass}
        />
      </Field>

      <Field id="contact-email" label={t("email")} error={errors.email}>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={contactLimits.emailMax * 2}
          required
          defaultValue={values?.email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={describe("email")}
          className={fieldClass}
        />
      </Field>

      <Field id="contact-topic" label={t("topic")} error={errors.topic}>
        <select
          id="contact-topic"
          name="topic"
          required
          defaultValue={values?.topic ?? contactTopics[0]}
          aria-invalid={errors.topic ? true : undefined}
          aria-describedby={describe("topic")}
          className={fieldClass}
        >
          {contactTopics.map((topic) => (
            <option key={topic} value={topic}>
              {t(`topics.${topic}`)}
            </option>
          ))}
        </select>
      </Field>

      <Field
        id="contact-message"
        label={t("message")}
        error={errors.message}
        hint={t("messageHint")}
      >
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={contactLimits.messageMax * 2}
          required
          defaultValue={values?.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message", "contact-message-hint")}
          className={`${fieldClass} resize-y`}
        />
      </Field>

      {/* Honeypot: people never see or reach it; bots fill every field. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={stamp} type="hidden" name="startedAt" defaultValue="" />
      <input type="hidden" name="locale" value={locale} />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending} data-magnetic="">
          {pending ? t("sending") : t("submit")}
        </Button>
        <p
          ref={status}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          data-contact-status={state.status}
          className={`max-w-[48ch] text-body-sm outline-none ${
            state.status === "success" ? "text-success" : "text-secondary"
          }`}
        >
          {state.status !== "idle" && state.status !== "invalid"
            ? t(`status.${state.status}`)
            : null}
        </p>
      </div>
    </form>
  );
}

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
};

function Field({ id, label, error, hint, children }: FieldProps) {
  const t = useTranslations("Contact.form");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-body-sm font-medium">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-caption text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-caption text-danger">
          {t(`errors.${error as "invalid"}`)}
        </p>
      ) : null}
    </div>
  );
}
