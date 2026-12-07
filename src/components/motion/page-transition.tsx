import { ViewTransition } from "react";

/**
 * Marks a portfolio page as a route-transition participant.
 *
 * The animation itself lives on the document root (`::view-transition-*(root)`
 * in `src/styles/view-transitions.css`), so the browser only snapshots the
 * viewport. Naming a whole page instead would capture its full height, which
 * for the home scroll scene is many screens tall.
 *
 * React starts a browser view transition when a mounted `ViewTransition`
 * enters or exits and is inside the viewport, so the marker is a fixed 1px
 * element that is always visible. It renders nothing, carries no content, and
 * is hidden from assistive technology. Every page renders exactly one marker,
 * so a route change always exits one and enters another. Same-page hash and
 * query changes keep the marker mounted and never start a transition.
 */
export function PageTransition() {
  return (
    <ViewTransition enter="page-marker" exit="page-marker" default="none">
      <span
        aria-hidden="true"
        data-page-transition=""
        className="pointer-events-none fixed top-0 left-0 size-px opacity-0"
      />
    </ViewTransition>
  );
}
