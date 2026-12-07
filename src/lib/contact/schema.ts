import { z } from "zod";

export const contactTopics = [
  "opportunity",
  "project",
  "collaboration",
  "other",
] as const;
export type ContactTopic = (typeof contactTopics)[number];

export const contactLimits = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 254,
  messageMin: 20,
  messageMax: 2000,
  maxLinks: 2,
  /** A human cannot read, type 20 characters and send in under this. */
  minFillMs: 1500,
} as const;

/**
 * Error codes, not sentences: the server never decides the language, the form
 * maps each code to a translated message.
 */
export type ContactErrorCode =
  "required" | "tooShort" | "tooLong" | "invalid" | "tooManyLinks";

export type ContactField = "name" | "email" | "topic" | "message";

const linkPattern = /(?:https?:\/\/|www\.)/gi;
// Control characters have no place in a name and enable header tricks.
const controlPattern = /[\u0000-\u001f\u007f]/;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "required")
    .min(contactLimits.nameMin, "tooShort")
    .max(contactLimits.nameMax, "tooLong")
    .refine((value) => !controlPattern.test(value), "invalid"),
  email: z
    .string()
    .trim()
    .min(1, "required")
    .max(contactLimits.emailMax, "tooLong")
    .pipe(z.email("invalid")),
  topic: z.enum(contactTopics, "invalid"),
  message: z
    .string()
    .trim()
    .min(1, "required")
    .min(contactLimits.messageMin, "tooShort")
    .max(contactLimits.messageMax, "tooLong")
    .refine(
      (value) =>
        (value.match(linkPattern) ?? []).length <= contactLimits.maxLinks,
      "tooManyLinks",
    ),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactStatus =
  | "idle"
  | "success"
  | "invalid"
  | "unavailable"
  | "rateLimited"
  | "tooFast"
  | "failed";

export type ContactState = {
  status: ContactStatus;
  fieldErrors?: Partial<Record<ContactField, ContactErrorCode>>;
  /** Echoed back so a failed attempt keeps what the person typed. */
  values?: { name: string; email: string; topic: string; message: string };
};

export const initialContactState: ContactState = { status: "idle" };

/** Validates raw form values and returns the first error code per field. */
export function validateContact(raw: Record<keyof ContactInput, unknown>) {
  const parsed = contactSchema.safeParse(raw);
  if (parsed.success) {
    return { data: parsed.data, errors: null } as const;
  }
  const errors: Partial<Record<ContactField, ContactErrorCode>> = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as ContactField | undefined;
    if (field && !errors[field]) {
      errors[field] = (
        issue.message === "Invalid input" ? "invalid" : issue.message
      ) as ContactErrorCode;
    }
  }
  return { data: null, errors } as const;
}
