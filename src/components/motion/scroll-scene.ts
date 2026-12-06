import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CoreScroll } from "./motion-preferences";

gsap.registerPlugin(ScrollTrigger);

const conditions = {
  motion: "(prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 64rem)",
  wide: "(min-width: 80rem)",
};

const revealStart = "top 88%";
const cleared = "opacity,transform,clipPath";

type Reveal = {
  elements: Element[];
  from: gsap.TweenVars;
  to: gsap.TweenVars;
};

type Header = {
  index: Element;
  targets: Element[];
  build: (timeline: gsap.core.Timeline) => void;
  rhythm: Rhythm;
};

type Scrub = {
  target: Element;
  from: gsap.TweenVars;
  to: gsap.TweenVars;
  trigger: ScrollTrigger.Vars;
};

/**
 * Effects are collected first and built in `build`, so every layout read
 * happens before the first style write instead of alternating per element.
 */
type Scene = {
  root: HTMLElement;
  /** Shortens travel distances on small screens. */
  reach: number;
  waiting: Set<Element>;
  reveals: Reveal[];
  headers: Header[];
  scrubs: Scrub[];
};

function all(root: ParentNode, selector: string) {
  return Array.from(root.querySelectorAll(selector));
}

function settle(scene: Scene, batch: Element[], vars: gsap.TweenVars) {
  for (const element of batch) {
    scene.waiting.delete(element);
  }
  gsap.to(batch, { clearProps: cleared, ...vars, overwrite: "auto" });
}

function reveal(
  scene: Scene,
  selector: string,
  from: gsap.TweenVars,
  to: gsap.TweenVars,
) {
  const elements = all(scene.root, selector);
  if (elements.length > 0) {
    scene.reveals.push({ elements, from, to });
  }
}

function scrub(
  scene: Scene,
  selector: string,
  from: gsap.TweenVars,
  to: gsap.TweenVars,
  trigger: (target: Element) => ScrollTrigger.Vars,
) {
  for (const target of all(scene.root, selector)) {
    scene.scrubs.push({ target, from, to, trigger: trigger(target) });
  }
}

const aroundParent = (scrubbing: number) => (target: Element) => ({
  trigger: target.parentElement,
  start: "top bottom",
  end: "bottom top",
  scrub: scrubbing,
});

type Rhythm = {
  x?: number;
  y?: number;
  duration: number;
  ease: string;
};

/** Each chapter enters with its own direction, distance, and pace. */
const chapterRhythm: Record<string, Rhythm> = {
  impact: { y: 36, duration: 0.9, ease: "power3.out" },
  about: { x: -28, duration: 1, ease: "power2.out" },
  work: { y: 48, duration: 1.1, ease: "expo.out" },
  experience: { x: -20, duration: 0.9, ease: "power3.out" },
  skills: { y: 24, duration: 0.8, ease: "power2.out" },
  services: { y: 20, duration: 0.8, ease: "power3.out" },
  contact: { y: 40, duration: 1.2, ease: "expo.out" },
};

function chapterHeaders(scene: Scene) {
  for (const chapter of all(scene.root, "[data-chapter]")) {
    const id = chapter.getAttribute("data-chapter") ?? "";
    const rhythm = chapterRhythm[id];
    const index = chapter.querySelector("[data-chapter-index]");
    if (!rhythm || !index) {
      continue;
    }
    const rule = chapter.querySelector("[data-chapter-rule]");
    const heading = chapter.querySelector("[data-chapter-heading]");
    const intro = chapter.querySelector("[data-chapter-intro]");
    scene.headers.push({
      index,
      targets: [index, rule, heading, intro].filter(
        (element): element is Element => element !== null,
      ),
      rhythm,
      build: (timeline) => {
        timeline.from(index, { opacity: 0, x: -12 * scene.reach });
        if (rule) {
          timeline.from(
            rule,
            { scaleX: 0, transformOrigin: "left center", duration: 1.1 },
            "<0.1",
          );
        }
        if (heading) {
          timeline.from(
            heading,
            {
              opacity: 0,
              x: (rhythm.x ?? 0) * scene.reach,
              y: (rhythm.y ?? 0) * scene.reach,
              clearProps: cleared,
            },
            "<0.05",
          );
        }
        if (intro) {
          timeline.from(
            intro,
            { opacity: 0, y: 14 * scene.reach, clearProps: cleared },
            "<0.15",
          );
        }
      },
    });
  }
}

function impact(scene: Scene) {
  reveal(
    scene,
    "[data-impact-card]",
    { opacity: 0, y: 40 * scene.reach },
    { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" },
  );
  reveal(
    scene,
    "[data-metric-value]",
    { clipPath: "inset(0 100% 0 0)" },
    {
      clipPath: "inset(0 0% 0 0)",
      duration: 1.1,
      delay: 0.15,
      stagger: 0.08,
      ease: "power4.out",
    },
  );
  scrub(
    scene,
    "[data-impact-field]",
    { rotate: -10 },
    { rotate: 14, ease: "none" },
    aroundParent(0.6),
  );
}

function about(scene: Scene) {
  const offsets = [28, 44, 36, 52, 32, 40];
  reveal(
    scene,
    "[data-about-card]",
    {
      opacity: 0,
      y: (index: number) =>
        (offsets[index % offsets.length] ?? 32) * scene.reach,
    },
    { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: "power2.out" },
  );
}

function work(scene: Scene, desktop: boolean) {
  reveal(
    scene,
    "[data-work-card]",
    { opacity: 0, y: 56 * scene.reach, scale: 0.985 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 1.1,
      stagger: 0.12,
      ease: "expo.out",
    },
  );
  reveal(
    scene,
    "[data-work-row]",
    { opacity: 0, x: -16 * scene.reach },
    { opacity: 1, x: 0, duration: 0.8, stagger: 0.06, ease: "power3.out" },
  );
  if (desktop) {
    scrub(
      scene,
      "[data-parallax]",
      { yPercent: -4 },
      { yPercent: 4, ease: "none" },
      aroundParent(0.6),
    );
  }
}

function experience(scene: Scene) {
  scrub(
    scene,
    "[data-timeline-progress]",
    { scaleY: 0 },
    { scaleY: 1, ease: "none", transformOrigin: "top center" },
    (target) => ({
      trigger: target.parentElement,
      start: "top 75%",
      end: "bottom 75%",
      scrub: 0.4,
    }),
  );
  reveal(
    scene,
    "[data-experience-entry]",
    { opacity: 0, x: -24 * scene.reach },
    { opacity: 1, x: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" },
  );
}

function skills(scene: Scene) {
  reveal(
    scene,
    "[data-skill-node]",
    { opacity: 0, scale: 0.6, transformOrigin: "50% 50%" },
    {
      opacity: 1,
      scale: 1,
      duration: 0.7,
      stagger: 0.07,
      ease: "back.out(1.4)",
    },
  );
  reveal(
    scene,
    "[data-skill-rail]",
    { strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      duration: 1.4,
      ease: "power2.inOut",
      clearProps: "strokeDashoffset",
    },
  );
  reveal(
    scene,
    "[data-skill-group]",
    { opacity: 0, y: 24 * scene.reach },
    { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "power2.out" },
  );
}

function services(scene: Scene) {
  reveal(
    scene,
    "[data-service-rule]",
    { scaleX: 0, transformOrigin: "left center" },
    { scaleX: 1, duration: 1, stagger: 0.07, ease: "power3.inOut" },
  );
  reveal(
    scene,
    "[data-service]",
    { opacity: 0, y: 20 * scene.reach },
    { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: "power3.out" },
  );
}

function contact(scene: Scene) {
  reveal(
    scene,
    "[data-contact-line]",
    { strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      duration: 1.6,
      stagger: 0.08,
      ease: "power2.inOut",
      clearProps: "strokeDashoffset",
    },
  );
  reveal(
    scene,
    "[data-contact-action]",
    { opacity: 0, y: 16 * scene.reach },
    { opacity: 1, y: 0, duration: 0.9, delay: 0.2, ease: "power3.out" },
  );
}

function chapterRail(scene: Scene) {
  scrub(
    scene,
    "[data-chapter-rail-fill]",
    { scaleY: 0 },
    { scaleY: 1, ease: "none", transformOrigin: "top center" },
    () => ({
      trigger: scene.root,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.3,
    }),
  );
}

function heroCore(scene: Scene, core: CoreScroll) {
  const hero = scene.root.querySelector("[data-hero]");
  if (!hero) {
    return;
  }
  ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "bottom top",
    onUpdate: (self) => {
      core.progress = self.progress;
    },
    onRefresh: (self) => {
      core.progress = self.progress;
    },
  });
}

function build(scene: Scene) {
  // Reads. Elements already on screen when the scene starts are never hidden.
  const limit = window.innerHeight * 0.92;
  const candidates = [
    ...scene.reveals.flatMap((item) => item.elements),
    ...scene.headers.map((header) => header.index),
  ];
  const below = new Set(
    candidates.filter((element) => element.getBoundingClientRect().top > limit),
  );
  const reveals = scene.reveals
    .map((item) => ({
      ...item,
      elements: item.elements.filter((element) => below.has(element)),
    }))
    .filter((item) => item.elements.length > 0);
  const headers = scene.headers.filter((header) => below.has(header.index));
  // Caches each parsed transform now, while layout is still clean, so the
  // writes below never force a layout per element.
  for (const element of [
    ...reveals.flatMap((item) => item.elements),
    ...headers.flatMap((header) => header.targets),
    ...scene.scrubs.map((item) => item.target),
  ]) {
    gsap.getProperty(element, "x");
  }

  // Writes.
  for (const item of reveals) {
    gsap.set(item.elements, item.from);
    for (const element of item.elements) {
      scene.waiting.add(element);
    }
  }
  const timelines = headers.map((header) => {
    const timeline = gsap.timeline({
      paused: true,
      defaults: { duration: header.rhythm.duration, ease: header.rhythm.ease },
    });
    header.build(timeline);
    return { index: header.index, timeline };
  });
  const tweens = scene.scrubs.map((item) => ({
    trigger: item.trigger,
    tween: gsap.fromTo(item.target, item.from, { ...item.to, paused: true }),
  }));

  // Triggers. Scrubbed ones render on refresh, so they come last.
  for (const item of reveals) {
    ScrollTrigger.batch(item.elements, {
      start: revealStart,
      once: true,
      onEnter: (batch) => settle(scene, batch, item.to),
    });
  }
  for (const { index, timeline } of timelines) {
    ScrollTrigger.create({
      trigger: index,
      start: revealStart,
      once: true,
      animation: timeline,
    });
  }
  for (const { trigger, tween } of tweens) {
    ScrollTrigger.create({ ...trigger, animation: tween });
  }
}

/**
 * Builds every scroll-linked effect of the homepage inside one
 * `gsap.matchMedia` scope. Reverting the scope removes all tweens, inline
 * styles, and ScrollTriggers, so unmounting, a locale change, or switching
 * on reduced motion restores the static page.
 */
export function mountScrollScene(root: HTMLElement, core: CoreScroll) {
  ScrollTrigger.config({ ignoreMobileResize: true });
  const media = gsap.matchMedia();

  media.add(conditions, (context) => {
    const {
      motion = false,
      desktop = false,
      wide = false,
    } = context.conditions ?? {};
    if (!motion) {
      return;
    }

    const scene: Scene = {
      root,
      reach: desktop ? 1 : 0.6,
      waiting: new Set(),
      reveals: [],
      headers: [],
      scrubs: [],
    };
    const revealFocused = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      for (const element of scene.waiting) {
        if (element.contains(target)) {
          scene.waiting.delete(element);
          gsap.set(element, { clearProps: cleared });
        }
      }
    };

    try {
      chapterHeaders(scene);
      impact(scene);
      about(scene);
      work(scene, desktop);
      experience(scene);
      skills(scene);
      services(scene);
      contact(scene);
      if (wide) {
        chapterRail(scene);
      }
      build(scene);
      heroCore(scene, core);
    } catch {
      queueMicrotask(() => context.revert());
      return;
    }

    root.addEventListener("focusin", revealFocused);
    root.dataset.motionScene = "active";
    root.dataset.motionTriggers = String(ScrollTrigger.getAll().length);

    return () => {
      root.removeEventListener("focusin", revealFocused);
      scene.waiting.clear();
      delete root.dataset.motionScene;
      delete root.dataset.motionTriggers;
      core.progress = 0;
    };
  });

  // No manual ScrollTrigger.refresh(): it restores the scroll position and
  // would cancel a smooth anchor scroll in progress. The plugin's own refresh
  // on load and resize is enough for once-only reveals.
  return () => {
    media.revert();
  };
}
