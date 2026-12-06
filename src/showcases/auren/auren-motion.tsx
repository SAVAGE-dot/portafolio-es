"use client";

import { useEffect } from "react";

/**
 * Scroll reveal for AUREN. Elements below the fold are hidden from JavaScript
 * only, so the content stays complete without it. Reduced motion never hides
 * anything, and focus reveals whatever it lands in.
 */
export function AurenMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const show = (element: Element) => {
      element.removeAttribute("data-hidden");
      observer.unobserve(element);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Element) {
        const owner = event.target.closest("[data-reveal]");
        if (owner) {
          show(owner);
        }
      }
    };

    for (const element of targets) {
      if (element.getBoundingClientRect().top > window.innerHeight * 0.92) {
        element.setAttribute("data-hidden", "");
        observer.observe(element);
      }
    }
    document.addEventListener("focusin", onFocus);

    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
      for (const element of targets) {
        element.removeAttribute("data-hidden");
      }
    };
  }, []);

  return null;
}
