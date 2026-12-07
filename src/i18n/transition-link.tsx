"use client";

import type { ComponentProps } from "react";
import { Link as BaseLink, usePathname } from "./navigation-base";

type LinkProps = ComponentProps<typeof BaseLink>;

/** Number of path segments, ignoring hash and query. `/` is 0. */
function depthOf(path: string) {
  const clean = path.split(/[?#]/)[0] ?? "";
  return clean.split("/").filter(Boolean).length;
}

function targetPath(href: LinkProps["href"]) {
  if (typeof href === "string") {
    return href;
  }
  return typeof href.pathname === "string" ? href.pathname : null;
}

/**
 * Locale-aware link that also tells the route transition which way the user
 * is going. Going deeper (home to a case, a list to its detail) is
 * `nav-forward`; going up is `nav-back`. Links at the same depth, and browser
 * back and forward, carry no type and use the default transition. An explicit
 * `transitionTypes` prop always wins. The language switch is a document
 * navigation, so it is animated by the `@view-transition` rule instead.
 *
 * `data-transition` mirrors the declared direction in the markup. Next queues
 * a navigation behind any prefetch still in flight, and a busy machine can
 * commit it outside the transition that carried the type; the page then uses
 * the default transition, which is why tests read the attribute for the
 * direction and the recorded transition for the animation.
 */
export function Link({ transitionTypes, ...props }: LinkProps) {
  const pathname = usePathname();
  const target = targetPath(props.href);

  let types = transitionTypes;
  if (!types) {
    if (target !== null && target.startsWith("/")) {
      const from = depthOf(pathname);
      const to = depthOf(target);
      if (to > from) {
        types = ["nav-forward"];
      } else if (to < from) {
        types = ["nav-back"];
      }
    }
  }

  return (
    <BaseLink
      transitionTypes={types}
      data-transition={types?.join(" ")}
      {...props}
    />
  );
}
