"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

export function ThemeSwitcher() {
  const t = useTranslations("Theme");
  const { setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => {
        const next = document.documentElement.classList.contains("light")
          ? "dark"
          : "light";
        setTheme(next);
      }}
      className="inline-flex size-11 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface-interactive"
    >
      <span className="theme-when-dark sr-only">{t("switchToLight")}</span>
      <span className="theme-when-light sr-only">{t("switchToDark")}</span>
      <span className="theme-when-dark" aria-hidden="true">
        <SunIcon />
      </span>
      <span className="theme-when-light" aria-hidden="true">
        <MoonIcon />
      </span>
    </button>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none">
      <circle
        cx="12"
        cy="12"
        r="3.25"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.5 1.5M16.5 16.5 18 18M18 6l-1.5 1.5M7.5 16.5 6 18"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none">
      <path
        d="M15.5 3.8A7.8 7.8 0 1 0 20.2 14 6.2 6.2 0 0 1 15.5 3.8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
