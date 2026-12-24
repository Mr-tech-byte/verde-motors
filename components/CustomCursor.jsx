"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Inertial acid dot + trailing ring. Only active for fine pointers and
 * disabled entirely when the visitor prefers reduced motion.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  // Decide once whether the custom cursor is appropriate for this visitor.
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!finePointer || reduceMotion) return undefined;

    setEnabled(true);
    return () => setEnabled(false);
  }, []);

  // Only runs after `enabled` is true, so both spans (and refs) exist here.
  useEffect(() => {
    if (!enabled) return undefined;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    document.documentElement.classList.add("has-custom-cursor");

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const dotPosition = { ...target };
    const ringPosition = { ...target };
    let visible = false;
    let frame = 0;

    const onPointerMove = (event) => {
      target.x = event.clientX;
      target.y = event.clientY;

      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }

      const interactive = event.target.closest(
        "a, button, [data-cursor], input, select, textarea, [role='button']",
      );
      const label = interactive?.getAttribute("data-cursor-label") || "";

      ring.dataset.hover = interactive ? "true" : "false";
      ring.dataset.label = label ? "true" : "false";
      ring.dataset.cursorLabel = label;
      dot.style.opacity = interactive ? "0.35" : "1";
    };

    const onPointerDown = () => {
      ring.style.scale = "0.82";
    };
    const onPointerUp = () => {
      ring.style.scale = "1";
    };
    const onPointerLeave = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    const render = () => {
      dotPosition.x += (target.x - dotPosition.x) * 0.62;
      dotPosition.y += (target.y - dotPosition.y) * 0.62;
      ringPosition.x += (target.x - ringPosition.x) * 0.16;
      ringPosition.y += (target.y - ringPosition.y) * 0.16;

      dot.style.transform = `translate3d(${dotPosition.x}px, ${dotPosition.y}px, 0)`;
      ring.style.transform = `translate3d(${ringPosition.x}px, ${ringPosition.y}px, 0)`;

      frame = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <span ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <span ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
