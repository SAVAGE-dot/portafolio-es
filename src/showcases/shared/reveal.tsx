"use client";

import { useEffect } from "react";

/**
 * Scroll reveal shared by the showcases. It carries no brand code: each brand
 * styles `[data-reveal][data-hidden]` itself. Only elements below the fold are
 * hidden, and only from JavaScript, so content stays complete without it. With
 * reduced motion nothing is hidden, and focus reveals whatever it lands in.
 */
export function ShowcaseReveal() {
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
