import { z } from "zod";
import {
  contactLimits,
  contactTopics,
  type ContactErrorCode,
  type ContactField,
} from "./limits";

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
