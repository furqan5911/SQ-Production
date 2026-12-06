"use client";

import { useEffect, useRef } from "react";

/*
  Dot + ring cursor follower. The native cursor stays visible; a small dot
  and a larger ring trail it with different easing (the dot catches up fast,
  the ring lags behind). Sizes match bukhariassociates.com (32px ring, 5px dot).
  The dot uses the brand accent (orange); the ring is white with
  mix-blend-difference so it stays visible on light areas (e.g. the quote form).
  Desktop / fine-pointer only — on touch devices nothing renders.
*/

const DOT_EASE = 0.35;
const RING_EASE = 0.14;
const RING_HOVER_SCALE = 1.3;
const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, summary";

export default function CursorTrail() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0, y: 0 };
    const dotPos = { x: 0, y: 0 };
    const ringPos = { x: 0, y: 0 };
    let ringScale = 1;
    let targetScale = 1;
    let visible = false;
    let raf = 0;

    function render() {
      const de = reduced ? 1 : DOT_EASE;
      const re = reduced ? 1 : RING_EASE;
      dotPos.x += (mouse.x - dotPos.x) * de;
      dotPos.y += (mouse.y - dotPos.y) * de;
      ringPos.x += (mouse.x - ringPos.x) * re;
      ringPos.y += (mouse.y - ringPos.y) * re;
      ringScale += (targetScale - ringScale) * 0.2;

      dot!.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%)`;
      ring!.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${ringScale})`;

      const settled =
        Math.abs(mouse.x - ringPos.x) < 0.1 &&
        Math.abs(mouse.y - ringPos.y) < 0.1 &&
        Math.abs(targetScale - ringScale) < 0.005;
      // Stop the loop once everything has caught up; mousemove restarts it.
      raf = settled ? 0 : requestAnimationFrame(render);
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(render);
    }

    function show(on: boolean) {
      visible = on;
      dot!.style.opacity = on ? "1" : "0";
      ring!.style.opacity = on ? "1" : "0";
    }

    function onMove(e: MouseEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visible) {
        dotPos.x = ringPos.x = mouse.x;
        dotPos.y = ringPos.y = mouse.y;
        show(true);
      }
      kick();
    }
    function onOver(e: MouseEvent) {
      const t = e.target as Element | null;
      targetScale = t?.closest?.(INTERACTIVE) ? RING_HOVER_SCALE : 1;
      kick();
    }
    function onDown() {
      targetScale *= 0.8;
      kick();
    }
    function onUp(e: MouseEvent) {
      onOver(e);
    }
    function onLeave() {
      show(false);
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="hidden [@media(pointer:fine)]:block">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 z-[10000] w-8 h-8 rounded-full border border-white pointer-events-none mix-blend-difference opacity-0 transition-opacity duration-300 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[10000] w-[5px] h-[5px] rounded-full bg-accent pointer-events-none opacity-0 transition-opacity duration-300 will-change-transform"
      />
    </div>
  );
}
