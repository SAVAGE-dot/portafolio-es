import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { locale as getLocaleParam } from "next/root-params";
import { routing, type AppLocale } from "./routing";

const messageCatalogs = {
  es: () => import("../../messages/es.json"),
  en: () => import("../../messages/en.json"),
} satisfies Record<AppLocale, () => Promise<{ default: unknown }>>;

export default getRequestConfig(async ({ locale }) => {
  let resolved: AppLocale = routing.defaultLocale;

  if (locale && hasLocale(routing.locales, locale)) {
    resolved = locale;
  } else {
    const paramValue = await getLocaleParam();
    if (hasLocale(routing.locales, paramValue)) {
      resolved = paramValue;
    }
  }

  return {
    locale: resolved,
    messages: (await messageCatalogs[resolved]()).default,
  };
});
