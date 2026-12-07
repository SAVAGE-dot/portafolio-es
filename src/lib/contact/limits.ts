/**
 * Constants and types shared by the form (client) and the server. Kept free of
 * Zod so the browser bundle does not ship the validator.
 */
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
