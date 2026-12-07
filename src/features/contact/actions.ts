"use server";

import { headers } from "next/headers";
import { getContactConfig } from "@/lib/contact/config";
import { contactLimiter, contactRates } from "@/lib/contact/rate-limit";
import { contactLimits, type ContactState } from "@/lib/contact/limits";
import { validateContact } from "@/lib/contact/schema";
import { sendContactMail } from "@/lib/contact/send";

function text(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

/**
 * Behind Nginx the visitor is `x-real-ip` (set from `$remote_addr`, so the
 * client cannot forge it). Without it, the LAST `x-forwarded-for` hop is the
 * one the proxy appended; earlier hops are client-supplied and ignored, so
 * rotating a forged header cannot dodge the per-visitor limits.
 */
async function visitorKey() {
  const list = await headers();
  const hops = list.get("x-forwarded-for")?.split(",") ?? [];
  const address = list.get("x-real-ip")?.trim() || hops.at(-1)?.trim();
  return address ? address.slice(0, 64) : "unknown";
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
