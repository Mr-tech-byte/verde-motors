"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";

const SmoothScrollContext = createContext({
  scrollTo: null,
  stop: null,
  start: null,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/**
 * Lenis smooth scrolling, exposed through context so navigation and the
 * category carousel can request scroll positions without fighting each other.
 * The whole site falls back to native scrolling for reduced-motion users.
 */
export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    const raf = (time) => {
      lenis.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    };
    rafRef.current = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafRef.current);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  const scrollTo = useCallback((target, options = {}) => {
    // Numeric targets are used by the pinned category carousel.
    if (typeof target === "number") {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, {
          duration: options.duration ?? 1.2,
          immediate: options.immediate ?? false,
          lock: options.lock ?? false,
        });
        return;
      }
      // No Lenis = reduced-motion mode (or a failed init): jump instantly.
      window.scrollTo({ top: target, behavior: "auto" });
      return;
    }

    const element =
      typeof target === "string" ? document.querySelector(target) : target;

    if (!element) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(element, {
        offset: options.offset ?? 0,
        duration: options.duration ?? 1.4,
        ...options,
      });
      return;
    }

    element.scrollIntoView({ behavior: "auto", block: "start" });
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const value = useMemo(
    () => ({ scrollTo, stop, start }),
    [scrollTo, stop, start],
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SmoothScrollContext.Provider>
  );
}
