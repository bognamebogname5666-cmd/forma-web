import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const buttonSelector = "a, button, summary, label";
const fieldSelector = "input, textarea, select, [contenteditable]";
const ease = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function enhanceMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ duration: 1.23, easing: ease, syncTouch: false, anchors: false });
  const sync = lenis.on("scroll", () => ScrollTrigger.update());
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);

  const reduceTravel = innerWidth < 680;
  const counters = gsap.utils.toArray<HTMLElement>("[data-count]");
  const scope = gsap.context(() => {
    const reveal = (trigger: HTMLElement, targets: HTMLElement[]) => {
      if (!targets.length || trigger.getBoundingClientRect().top < innerHeight * .76) return;
      gsap.fromTo(targets, { opacity: 0, y: reduceTravel ? 24 : 40 }, {
        opacity: 1, y: 0, duration: .76, stagger: .08, ease: "power4.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger, start: "top 78%", once: true },
      });
    };
    for (const node of gsap.utils.toArray<HTMLElement>("[data-reveal]")) reveal(node, [node]);
    for (const group of gsap.utils.toArray<HTMLElement>("[data-stagger]")) {
      reveal(group, Array.from(group.children) as HTMLElement[]);
    }
    const scene = document.querySelector(".hero");
    if (scene && !reduceTravel) {
      gsap.to("[data-parallax]", {
        y: () => (scene.getBoundingClientRect().height * .33), ease: "none",
        scrollTrigger: { trigger: scene, start: "top top", end: "bottom top", scrub: .6, invalidateOnRefresh: true },
      });
    }
    const timeline = document.querySelector(".timeline");
    if (timeline) {
      gsap.fromTo("[data-timeline-fill]", { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: timeline, start: "top 77%", end: "bottom 58%", scrub: .45 },
      });
    }
    for (const item of counters) {
      const count = { value: 0 };
      gsap.to(count, {
        value: Number(item.dataset.count), duration: .65, ease: "power2.out",
        onUpdate: () => { item.textContent = String(Math.round(count.value)).padStart(2, "0"); },
        scrollTrigger: { trigger: item, start: "top 83%", once: true },
      });
    }
  });

  function anchor(event: MouseEvent) {
    if (!(event.target instanceof Element) || event.defaultPrevented || event.button !== 0 || event.detail === 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href^='#']");
    const hash = link?.getAttribute("href");
    if (!hash || hash.length < 2 || link?.classList.contains("skip")) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, "", hash);
    lenis.scrollTo(target);
  }
  document.addEventListener("click", anchor);

  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const ring = document.querySelector<HTMLElement>(".cursor-ring");
  const dot = document.querySelector<HTMLElement>(".cursor-dot");
  const magnets = gsap.utils.toArray<HTMLElement>("[data-magnetic]");
  let cursorFrame = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let active = false;
  let nature: HTMLElement | null = null;

  function renderCursor() {
    if (!ring || !dot) return;
    x += (targetX - x) * .15;
    y += (targetY - y) * .15;
    ring.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    dot.style.transform = "translate3d(" + targetX + "px," + targetY + "px,0)";
    cursorFrame = Math.hypot(targetX - x, targetY - y) > .18 ? requestAnimationFrame(renderCursor) : 0;
  }
  function resetMagnet() {
    nature?.style.removeProperty("--magnet-x");
    nature?.style.removeProperty("--magnet-y");
    nature = null;
  }
  function hideCursor() {
    document.documentElement.classList.remove("pointer-active", "pointer-interactive");
    active = false;
    resetMagnet();
  }
  function follow(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
    if (event.target.closest(fieldSelector)) { hideCursor(); return; }
    targetX = event.clientX;
    targetY = event.clientY;
    if (!active) { x = targetX; y = targetY; active = true; }
    document.documentElement.classList.add("pointer-active");
    document.documentElement.classList.toggle("pointer-interactive", !!event.target.closest(buttonSelector));
    if (!cursorFrame) cursorFrame = requestAnimationFrame(renderCursor);

    let closest: { node: HTMLElement; dx: number; dy: number; distance: number } | undefined;
    for (const node of magnets) {
      const bounds = node.getBoundingClientRect();
      const dx = targetX - (bounds.left + bounds.width / 2);
      const dy = targetY - (bounds.top + bounds.height / 2);
      const distance = Math.hypot(dx,dy);
      if (distance < 76 && distance < (closest?.distance ?? Infinity)) closest = { node, dx, dy, distance };
    }
    if (nature !== closest?.node) resetMagnet();
    if (closest) {
      nature = closest.node;
      nature.style.setProperty("--magnet-x", closest.dx * .15 + "px");
      nature.style.setProperty("--magnet-y", closest.dy * .15 + "px");
    }
  }
  if (finePointer) {
    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", hideCursor);
    window.addEventListener("blur", hideCursor);
  }

  let disposed = false;
  let resizeTimer = 0;
  const content = document.querySelector("main");
  const observer = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
  });
  if (content) observer.observe(content);
  void document.fonts.ready.then(() => { if (!disposed) ScrollTrigger.refresh(); });
  return () => {
    disposed = true;
    observer.disconnect();
    window.clearTimeout(resizeTimer);
    scope.revert();
    for (const item of counters) item.textContent = String(Number(item.dataset.count)).padStart(2, "0");
    gsap.ticker.remove(tick);
    sync();
    lenis.destroy();
    document.removeEventListener("click", anchor);
    window.removeEventListener("pointermove", follow);
    document.documentElement.removeEventListener("pointerleave", hideCursor);
    window.removeEventListener("blur", hideCursor);
    cancelAnimationFrame(cursorFrame);
    hideCursor();
  };
}
