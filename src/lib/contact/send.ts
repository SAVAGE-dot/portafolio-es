import { Resend } from "resend";
import type { ContactConfig } from "./config";
import type { ContactInput } from "./schema";

const topicLabel: Record<ContactInput["topic"], string> = {
  opportunity: "Oportunidad profesional",
  project: "Proyecto de software",
  collaboration: "Colaboración técnica",
  other: "Otro",
};

/** Header values must be a single line. */
function oneLine(value: string) {
  return value.replace(/[\r\n\u2028\u2029]+/g, " ").trim();
}

export function buildContactMail(
  input: ContactInput,
  locale: "es" | "en",
  config: ContactConfig,
) {
  return {
    from: config.from,
    to: config.to,
    replyTo: input.email,
    subject: oneLine(
      `Portafolio · ${topicLabel[input.topic]} · ${input.name}`,
    ).slice(0, 150),
    // Plain text only: nothing the visitor typed is ever interpreted as HTML.
    text: [
      "Nuevo mensaje desde el formulario del portafolio.",
      "",
      `Nombre: ${oneLine(input.name)}`,
      `Correo: ${input.email}`,
      `Tipo: ${topicLabel[input.topic]}`,
      `Idioma del sitio: ${locale}`,
      "",
      input.message,
    ].join("\n"),
  };
}

/** Sends the message. Returns false on any provider failure. */
export async function sendContactMail(
  input: ContactInput,
  locale: "es" | "en",
  config: ContactConfig,
) {
  try {
    const resend = new Resend(config.apiKey);
    const { error } = await resend.emails.send(
      buildContactMail(input, locale, config),
    );
    if (error) {
      // Only the provider's error name is logged: never the message, the
      // visitor's address, or the key.
      console.error("contact: provider rejected the message", error.name);
      return false;
    }
    return true;
  } catch {
    console.error("contact: the mail provider could not be reached");
    return false;
  }
}
