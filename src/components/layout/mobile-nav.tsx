"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { contactHref } from "@/config/navigation";
import { usePathname } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { SiteNav } from "./site-nav";

const focusableSelector = "a[href], button:not([disabled])";

export function MobileNav() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState(pathname);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  if (pathname !== path) {
    setPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    const panel = panelRef.current;
    const button = buttonRef.current;
    const header = button?.closest("header");
    const main = document.getElementById("content");
    const footer = document.querySelector("footer");
    const html = document.documentElement;
    const body = document.body;
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      paddingRight: html.style.paddingRight,
    };
    const scrollbar = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbar > 0) {
      html.style.paddingRight = `${scrollbar}px`;
    }
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    panel?.querySelector<HTMLElement>("a, button")?.focus();

    function visibleFocusable() {
      const nodes = [
        ...(header?.querySelectorAll<HTMLElement>(focusableSelector) ?? []),
        ...(panel?.querySelectorAll<HTMLElement>(focusableSelector) ?? []),
      ];

      return [...new Set(nodes)].filter(
        (element) => element.getClientRects().length > 0,
      );
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        button?.focus();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const items = visibleFocusable();
      if (items.length === 0) {
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (
        event.shiftKey &&
        (active === first || !items.includes(active as HTMLElement))
      ) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      html.style.overflow = previous.htmlOverflow;
      body.style.overflow = previous.bodyOverflow;
      html.style.paddingRight = previous.paddingRight;
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
    };
  }, [open]);

  function close() {
    window.setTimeout(() => setOpen(false), 0);
  }

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-md border border-border bg-background"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        <VisuallyHidden>{open ? t("closeMenu") : t("openMenu")}</VisuallyHidden>
        <MenuIcon open={open} />
      </button>
      {open ? (
        <div
          id={panelId}
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("menu")}
          data-mobile-menu
          className="fixed inset-x-0 bottom-0 z-50 overflow-y-auto overscroll-contain bg-background top-[var(--header-height)]"
        >
          <Container className="flex flex-col gap-4 py-6">
            <SiteNav onNavigate={close} />
            <div className="border-t border-border pt-4">
              <ButtonLink href={contactHref} onClick={close}>
                {t("contact")}
              </ButtonLink>
            </div>
          </Container>
        </div>
      ) : null}
    </div>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none">
      {open ? (
        <path
          d="M6 6l12 12M18 6 6 18"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M4 7h16M4 12h16M4 17h10"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
