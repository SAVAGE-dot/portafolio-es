"use client";

import { useEffect, useRef } from "react";

type Streamline = {
  base: number;
  x: number;
  speed: number;
  length: number;
  alpha: number;
};

type VoltageFlowProps = { className?: string };

/** Small seeded generator so the layout is the same on every visit. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Airflow streamlines drawn on a 2D canvas. They bend over the roofline of
 * the car, drift left to right and fade. This is deliberately not WebGL: it
 * is a few hundred line segments, so the 2D context is enough and costs far
 * less. It pauses off screen and in hidden tabs, and under reduced motion it
 * draws one still frame.
 */
export function VoltageFlow({ className }: VoltageFlowProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    const surface = canvas;
    const ctx = context;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let onScreen = true;
    let lines: Streamline[] = [];

    function build() {
      const random = seeded(27);
      const count = width < 720 ? 38 : 72;
      lines = Array.from({ length: count }, () => ({
        base: 0.06 + random() * 0.5,
        x: random() * width,
        speed: 90 + random() * 220,
        length: 70 + random() * 190,
        alpha: 0.12 + random() * 0.4,
      }));
    }

    /** Vertical offset of a streamline at `x`: it rides up over the car. */
    function offset(x: number, y: number) {
      const roof = height * 0.56;
      if (y >= roof) {
        return 0;
      }
      const spread = width * 0.2;
      const bump = Math.exp(-(((x - width * 0.5) / spread) ** 2));
      const closeness = Math.max(0, 1 - (roof - y) / (height * 0.34));
      return -bump * closeness * height * 0.09;
    }

    function trace(line: Streamline, from: number, to: number) {
      const y = line.base * height;
      ctx.beginPath();
      for (let x = from; x <= to; x += 12) {
        const py = y + offset(x, y);
        if (x === from) {
          ctx.moveTo(x, py);
        } else {
          ctx.lineTo(x, py);
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      for (const line of lines) {
        const tail = Math.max(0, line.x - line.length);
        const gradient = ctx.createLinearGradient(tail, 0, line.x, 0);
        gradient.addColorStop(0, "rgba(200,255,46,0)");
        gradient.addColorStop(1, `rgba(200,255,46,${line.alpha})`);
        ctx.strokeStyle = gradient;
        trace(line, tail, line.x);
        ctx.stroke();
      }
    }

    function drawStill() {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (const line of lines) {
        ctx.strokeStyle = `rgba(200,255,46,${line.alpha * 0.55})`;
        trace(line, 0, width);
        ctx.stroke();
      }
    }

    function tick(time: number) {
      const delta = Math.min(0.05, (time - last) / 1000 || 0);
      last = time;
      for (const line of lines) {
        line.x += line.speed * delta;
        if (line.x - line.length > width) {
          line.x = 0;
        }
      }
      draw();
      frame = window.requestAnimationFrame(tick);
    }

    function stop() {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    function sync() {
      stop();
      if (motion.matches) {
        drawStill();
        return;
      }
      if (onScreen && !document.hidden) {
        last = performance.now();
        frame = window.requestAnimationFrame(tick);
      }
    }

    function resize() {
      const box = surface.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(box.width));
      height = Math.max(1, Math.round(box.height));
      surface.width = width * ratio;
      surface.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      build();
      sync();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(surface);
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      sync();
    });
    visibility.observe(surface);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
