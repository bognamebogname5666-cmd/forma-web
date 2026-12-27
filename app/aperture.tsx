"use client";

import { useEffect, useRef } from "react";

type Renderer = ReturnType<typeof import("./aperture-renderer").createAperture>;
const idleSpeed = (2 * Math.PI) / 48;
const minimumPixelBudget = 1_200_000;

export function Aperture() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = container.current;
    const canvas = stage?.querySelector("canvas");
    const hero = document.querySelector<HTMLElement>(".hero");
    const poster = hero?.querySelector<HTMLElement>(".hero-art");
    const phone = hero?.querySelector<HTMLElement>(".phone-wrap");
    if (!stage || !canvas || !hero || !poster || !phone) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: Renderer | undefined;
    let disposed = false;
    let lost = false;
    let loading = false;
    let frame = 0;
    let lastTime = 0;
    let lastScroll = 0;
    let angle = 0;
    let boost = 0;
    let previousProgress = -1;
    let width = 0, height = 0;
    let startX = 0, startY = 0, diameter = 0, travel = 1;
    let slowFrames = 0;
    let pixelBudget = 2_000_000;

    const measure = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      const image = poster.getBoundingClientRect();
      const mobile = matchMedia("(max-width: 760px)").matches;
      // Match the source artwork's center (709, 451) and CSS object-position.
      const scale = mobile ? Math.min(image.width / 1280, image.height / 960)
        : Math.max(image.width / 1280, image.height / 960);
      diameter = 1048 * scale;
      if (mobile) {
        const demo = phone.getBoundingClientRect();
        startX = demo.left + demo.width / 2;
        startY = demo.top + window.scrollY + demo.height / 2;
      } else {
        startX = image.left + image.width / 2 + 69 * scale;
        startY = image.top + window.scrollY + image.height * .41 + (451 - 960 * .41) * scale;
      }
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      travel = Math.max(1, hero.getBoundingClientRect().bottom + window.scrollY - padding);
      const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(pixelBudget / (width * height)));
      if (width && height) renderer?.resize(width, height, ratio);
    };

    const pause = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = boost = 0;
    };
    const release = () => {
      pause();
      delete stage.dataset.ready;
      renderer?.dispose();
      renderer = undefined;
    };

    const draw = (time: number) => {
      frame = 0;
      if (!renderer) return;
      const elapsed = lastTime ? (time - lastTime) / 1000 : 0;
      const scroll = Math.max(0, window.scrollY);
      const distance = Math.max(0, scroll - Math.max(travel, lastScroll));
      const target = elapsed ? Math.min(1.5, distance / (elapsed * height)) : 0;
      const dt = Math.min(elapsed, .1);
      boost += (target - boost) * (1 - Math.exp(-dt / (target > boost ? .12 : .32)));
      angle += idleSpeed * (1 + boost) * dt;
      lastScroll = scroll;
      lastTime = time;
      const t = Math.min(1, scroll / travel);
      const progress = t * t * (3 - 2 * t);
      if (progress !== previousProgress) {
        stage.style.setProperty("--progress", String(progress));
        previousProgress = progress;
      }
      if (elapsed > .04) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames >= 18 && pixelBudget > minimumPixelBudget) {
        pixelBudget = minimumPixelBudget;
        slowFrames = 0;
        measure();
      }
      try {
        renderer.render(
          startX + (width * .79 - startX) * progress,
          startY + (height * .34 - startY) * t,
          diameter * (1 - progress / 3),
          angle,
        );
      } catch {
        release();
        return;
      }
      if (!stage.dataset.ready) stage.dataset.ready = "true";
      frame = requestAnimationFrame(draw);
    };

    const sync = async () => {
      if (disposed || lost || reduced.matches) return release();
      if (document.hidden) return pause();
      if (frame || loading) return;
      if (!renderer) {
        loading = true;
        try {
          const { createAperture } = await import("./aperture-renderer");
          if (disposed || lost || reduced.matches || document.hidden) return;
          renderer = createAperture(canvas);
          measure();
        } catch {
          return release();
        } finally {
          loading = false;
        }
      }
      frame = requestAnimationFrame(draw);
    };
    const onLoss = (event: Event) => {
      event.preventDefault();
      lost = true;
      release();
    };
    const onRestore = () => {
      lost = false;
      void sync();
    };
    const observer = new ResizeObserver(measure);
    for (const element of [stage, hero, poster, phone]) observer.observe(element);
    canvas.addEventListener("webglcontextlost", onLoss);
    canvas.addEventListener("webglcontextrestored", onRestore);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    void sync();
    return () => {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLoss);
      canvas.removeEventListener("webglcontextrestored", onRestore);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      release();
    };
  }, []);

  return <div className="aperture" ref={container} aria-hidden="true"><canvas /></div>;
}
