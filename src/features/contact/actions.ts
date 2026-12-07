"use server";

import { headers } from "next/headers";
import { getContactConfig } from "@/lib/contact/config";
import { contactLimiter, contactRates } from "@/lib/contact/rate-limit";
import {
  contactLimits,
  validateContact,
  type ContactState,
} from "@/lib/contact/schema";
import { sendContactMail } from "@/lib/contact/send";

function text(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

/** Behind Nginx the first `x-forwarded-for` hop is the visitor. */
async function visitorKey() {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || list.get("x-real-ip") || "unknown";
}

/**
 * Order matters: spam is dropped before it costs anything, the cheap attempt
 * limit comes before validation, and a send slot is only consumed once the
 * message is valid and the provider is configured.
 *
 * Next.js already rejects Server Action requests whose `Origin` does not match
 * the host, which covers cross-site form posts.
 */
export async function submitContact(
  _previous: ContactState,
  data: FormData,
): Promise<ContactState> {
  // Honeypot: a field real people never see. Bots get a quiet success.
  if (text(data, "website").trim() !== "") {
    return { status: "success" };
  }

  const visitor = await visitorKey();
  const attempt = contactRates.attempt;
  if (
    !contactLimiter.take(`attempt:${visitor}`, attempt.limit, attempt.windowMs)
  ) {
    return { status: "rateLimited" };
  }

  const values = {
    name: text(data, "name"),
    email: text(data, "email"),
    topic: text(data, "topic"),
    message: text(data, "message"),
  };
  const checked = validateContact(values);
  if (!checked.data) {
    return { status: "invalid", fieldErrors: checked.errors, values };
  }

  // The form stamps its own render time; a missing stamp (no JavaScript) is
  // allowed and left to the honeypot and the limits.
  const startedAt = Number(text(data, "startedAt"));
  if (
    Number.isFinite(startedAt) &&
    startedAt > 0 &&
    Date.now() - startedAt < contactLimits.minFillMs
  ) {
    return { status: "tooFast", values };
  }

  const config = getContactConfig();
  if (!config) {
    return { status: "unavailable", values };
  }

  const send = contactRates.send;
  const daily = contactRates.daily;
  if (
    !contactLimiter.peek("send:all", daily.limit, daily.windowMs) ||
    !contactLimiter.take(`send:${visitor}`, send.limit, send.windowMs)
  ) {
    return { status: "rateLimited", values };
  }

  const locale = text(data, "locale") === "en" ? "en" : "es";
  if (!(await sendContactMail(checked.data, locale, config))) {
    return { status: "failed", values };
  }
  contactLimiter.take("send:all", daily.limit, daily.windowMs);
  return { status: "success" };
}
