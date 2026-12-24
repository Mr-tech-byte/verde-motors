"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { NAV_LINKS, SHOWROOM } from "@/lib/data";
import { EASE } from "@/lib/utils";
import { useSmoothScroll } from "@/components/SmoothScroll";
import Magnetic from "@/components/Magnetic";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [deep, setDeep] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const menuRef = useRef(null);
  const { scrollY } = useScroll();
  const { scrollTo, stop, start } = useSmoothScroll();

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 28);
    setDeep(value > window.innerHeight * 0.9);
  });

  // Lock page scroll while the full-screen mobile menu is open.
  useEffect(() => {
    if (!open) return undefined;

    stop();
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const focusTimer = window.setTimeout(() => {
      menuRef.current?.querySelector("a")?.focus();
    }, 380);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = previousOverflow;
      start();
    };
  }, [open, stop, start]);

  const go = useCallback(
    (event, href) => {
      event.preventDefault();
      setOpen(false);
      start();

      if (href === "#top") {
        if (window.__lenis) {
          window.__lenis.scrollTo(0, { duration: 1.4 });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      scrollTo(href, { duration: 1.3, immediate: false });
    },
    [scrollTo, start],
  );

  return (
    <>
      <header className="site-header" data-scrolled={scrolled || open}>
        <div className="container-verde flex h-full items-center justify-between gap-6">
          <a
            href="#top"
            className="brand-mark"
            onClick={(event) => go(event, "#top")}
            aria-label="VERDE MOTORS — на главную"
            data-cursor-label="Наверх"
          >
            <span>VERDE</span>
            <span className="brand-mark__dot" aria-hidden="true" />
            <span className="font-mono text-[9px] font-normal tracking-[0.22em] text-bone/45">
              MOTORS
            </span>
          </a>

          <nav
            className="hidden items-center gap-9 lg:flex"
            aria-label="Основная навигация"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link"
                onClick={(event) => go(event, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Magnetic className="nav-book">
              <a
                href="#test-drive"
                className="btn btn--outline !min-h-[42px] !px-5 !text-[9px]"
                onClick={(event) => go(event, "#test-drive")}
                data-cursor-label="Запись"
              >
                Забронировать
                <span className="brand-mark__dot" aria-hidden="true" />
              </a>
            </Magnetic>

            <button
              ref={menuButtonRef}
              type="button"
              className="icon-btn lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="relative flex h-4 w-5 flex-col justify-center gap-[5px]">
                <span
                  className="block h-px w-full bg-current transition-transform duration-500"
                  style={{
                    transform: open
                      ? "translateY(3px) rotate(45deg)"
                      : "none",
                  }}
                />
                <span
                  className="block h-px w-full bg-current transition-transform duration-500"
                  style={{
                    transform: open
                      ? "translateY(-3px) rotate(-45deg)"
                      : "none",
                  }}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={menuRef}
        className="menu-overlay lg:hidden"
        data-open={open}
        aria-hidden={!open}
        inert={open ? undefined : true}
      >
        <p className="eyebrow eyebrow--acid mb-6">Навигация / 2026</p>
        <nav aria-label="Мобильная навигация">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              className="menu-link"
              onClick={(event) => go(event, link.href)}
              tabIndex={open ? 0 : -1}
            >
              {link.label}
              <span>0{index + 1}</span>
            </a>
          ))}
        </nav>
        <div className="mt-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow mb-2">Шоурум</p>
            <p className="text-sm text-bone/60">
              {SHOWROOM.city}, {SHOWROOM.address}
            </p>
          </div>
          <a
            href={`tel:${SHOWROOM.phone.replace(/\s/g, "")}`}
            className="font-mono text-sm text-bone hover:text-acid"
          >
            {SHOWROOM.phone}
          </a>
        </div>
      </div>

      {/* Tiny page indicator inside the header on desktop */}
      <AnimatePresence>
        {deep && (
          <motion.div
            className="pointer-events-none fixed right-8 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.8, ease: EASE }}
            aria-hidden="true"
          >
            <span className="font-mono text-[8px] tracking-[0.2em] text-bone/30 [writing-mode:vertical-rl]">
              VERDE / PRIVATE SHOWROOM
            </span>
            <span className="block h-14 w-px bg-gradient-to-b from-acid to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
