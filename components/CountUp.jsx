"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animated technical counter. Re-runs every time `runKey` changes, so
 * switching categories always feels like a fresh instrument readout.
 */
export default function CountUp({
  value,
  decimals = 0,
  duration = 1.2,
  runKey = 0,
  play = true,
  className,
}) {
  const [display, setDisplay] = useState(0);
  const frameRef = useRef(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      setDisplay(play ? value : 0);
      return undefined;
    }

    if (!play) {
      setDisplay(0);
      return undefined;
    }

    const start = performance.now();
    let frame = 0;

    const tick = (now) => {
      const progress = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(value * eased);

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
        frameRef.current = frame;
      }
    };

    setDisplay(0);
    frame = requestAnimationFrame(tick);
    frameRef.current = frame;

    return () => cancelAnimationFrame(frameRef.current);
  }, [value, duration, runKey, play]);

  const formatted = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(display);

  return <span className={className}>{formatted}</span>;
}
