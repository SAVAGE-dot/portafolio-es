import { z } from "zod";

/**
 * Server-only mail configuration. None of these names starts with
 * `NEXT_PUBLIC_`, so Next.js never ships them to the browser. They are read at
 * request time, so the container can be configured without a rebuild.
 */
const configSchema = z.object({
  RESEND_API_KEY: z.string().trim().min(1),
  CONTACT_TO_EMAIL: z
    .string()
    .trim()
    .transform((value) =>
      value
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.email()).min(1).max(5)),
  // Accepts `name@domain` or `Name <name@domain>`.
  CONTACT_FROM_EMAIL: z
    .string()
    .trim()
    .refine(
      (value) =>
        z.email().safeParse(value).success ||
        /^[^<>\r\n]{1,60} <[^<>\s@]+@[^<>\s@]+>$/.test(value),
    ),
});

export type ContactConfig = {
  apiKey: string;
  to: string[];
  from: string;
};

/** Returns the mail settings, or null when the form cannot send yet. */
export function getContactConfig(): ContactConfig | null {
  const parsed = configSchema.safeParse(process.env);
  if (!parsed.success) {
    return null;
  }
  return {
    apiKey: parsed.data.RESEND_API_KEY,
    to: parsed.data.CONTACT_TO_EMAIL,
    from: parsed.data.CONTACT_FROM_EMAIL,
  };
}
