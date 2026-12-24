"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { CATEGORIES } from "@/lib/data";
import { EASE, cn, seeded } from "@/lib/utils";
import { useSmoothScroll } from "@/components/SmoothScroll";
import CarIllustration from "@/components/CarIllustration";
import CountUp from "@/components/CountUp";

const COUNT = CATEGORIES.length;

function useIsMobile() {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 820px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return mobile;
}

/**
 * Variants for the hero car of each category.
 * Desktop: car enters from the side, overshoots, then settles back.
 * Mobile: the same choreography runs vertically.
 * Exit: the previous car leaves through the opposite edge with blur.
 */
const carVariants = {
  enter: ({ direction, mobile }) =>
    mobile
      ? { y: `${direction * 94}%`, x: "0%", opacity: 0, filter: "blur(16px)" }
      : { x: `${direction * 118}%`, y: "0%", opacity: 0, filter: "blur(18px)" },
  center: ({ direction, mobile }) => {
    const transition = {
      duration: 1.5,
      times: [0, 0.68, 1],
      ease: [EASE, EASE],
    };

    if (mobile) {
      return {
        y: [`${direction * 94}%`, `${direction * -2.6}%`, "0%"],
        x: "0%",
        opacity: [0, 1, 1],
        filter: ["blur(16px)", "blur(2.5px)", "blur(0px)"],
        transition,
      };
    }

    return {
      x: [`${direction * 118}%`, `${direction * -2.8}%`, "0%"],
      y: "0%",
      opacity: [0, 1, 1],
      filter: ["blur(18px)", "blur(2.5px)", "blur(0px)"],
      transition,
    };
  },
  exit: ({ direction, mobile }) =>
    mobile
      ? {
          y: `${direction * -112}%`,
          opacity: 0,
          filter: "blur(16px)",
          transition: { duration: 1.05, ease: EASE },
        }
      : {
          x: `${direction * -120}%`,
          opacity: 0,
          filter: "blur(16px)",
          transition: { duration: 1.05, ease: EASE },
        },
};

/** Horizontal (or rotated on mobile) speed streaks that shoot across the stage. */
function SpeedStreaks({ direction }) {
  const lines = Array.from({ length: 13 });

  return (
    <div className="category-speedlines" aria-hidden="true">
      {lines.map((_, index) => {
        const acid = index % 4 === 0;
        const top = 12 + seeded(index, 3) * 72;
        const width = 8 + seeded(index, 7) * 18;
        const delay = 0.02 + seeded(index, 11) * 0.24;
        const duration = 0.55 + seeded(index, 5) * 0.45;
        const start = direction > 0 ? "62vw" : "-62vw";
        const end = direction > 0 ? "-72vw" : "72vw";

        return (
          <motion.span
            key={index}
            className={cn("speed-line", acid && "speed-line--acid")}
            style={{ top: `${top}%`, width: `${width}%`, left: 0 }}
            initial={{ x: start, opacity: 0 }}
            animate={{ x: end, opacity: [0, 0.9, 0] }}
            transition={{
              duration,
              delay,
              times: [0, 0.35, 1],
              ease: EASE,
            }}
          />
        );
      })}
    </div>
  );
}

/** Brake dust + a few acid sparks kicked up around the tyres. */
function DustBurst({ seed, direction }) {
  const particles = Array.from({ length: 26 });

  return (
    <div className="category-dust" aria-hidden="true">
      {particles.map((_, index) => {
        const spark = index % 5 === 0;
        const left = 18 + seeded(index, seed + 1) * 64;
        const bottom = seeded(index, seed + 4) * 16;
        const size = spark
          ? 2 + seeded(index, seed + 5) * 2
          : 4 + seeded(index, seed + 6) * 7;
        const dx =
          (seeded(index, seed + 2) - 0.5) * 220 - direction * (40 + seeded(index, seed + 7) * 120);
        const dy = -(20 + seeded(index, seed + 3) * 110);
        const delay = 0.58 + seeded(index, seed + 8) * 0.2;
        const duration = 0.85 + seeded(index, seed + 9) * 0.5;

        return (
          <motion.span
            key={`${seed}-${index}`}
            className="dust-particle"
            data-spark={spark ? "true" : "false"}
            style={{
              left: `${left}%`,
              bottom: `${bottom}%`,
              width: size,
              height: size,
            }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{
              x: [0, dx * 0.55, dx],
              y: [0, dy * 0.7, dy],
              opacity: [0, spark ? 0.95 : 0.72, 0],
              scale: [0.4, 1, 0.4],
            }}
            transition={{
              duration,
              delay,
              times: [0, 0.35, 1],
              ease: EASE,
            }}
          />
        );
      })}
    </div>
  );
}

function ArrowIcon({ direction }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M11 3.5 5.5 9l5.5 5.5" : "M7 3.5 12.5 9 7 14.5"}
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Pinned cinematic carousel.
 *
 * Scroll mechanics: the section is (N + 1) viewports tall while its inner
 * stage is `position: sticky`. Scroll progress is split into N equal
 * segments; crossing a boundary activates the next category and drives the
 * car choreography. Arrow buttons, dots, keyboard and horizontal swipe all
 * programmatically scroll to the same boundaries, so there is one source of
 * truth and no fighting animation systems.
 */
export default function CategoryShowcase() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const targetRef = useRef(null);
  const activeRef = useRef(0);
  const driveTimerRef = useRef(0);
  const lockTimerRef = useRef(0);
  const touchRef = useRef(null);

  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [driving, setDriving] = useState(false);
  const [navLocked, setNavLocked] = useState(false);
  const [started, setStarted] = useState(false);

  const isMobile = useIsMobile();
  const { scrollTo } = useSmoothScroll();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  /** Start the headlight/wheel animation and temporarily lock navigation. */
  const startDrive = useCallback(() => {
    setDriving(true);
    // Reduced-motion visitors get the final frame without waiting on a lock.
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.clearTimeout(driveTimerRef.current);
    window.clearTimeout(lockTimerRef.current);

    if (reduceMotion) {
      setNavLocked(false);
    } else {
      setNavLocked(true);
      lockTimerRef.current = window.setTimeout(
        () => setNavLocked(false),
        1280,
      );
    }

    driveTimerRef.current = window.setTimeout(() => setDriving(false), 1650);
  }, []);

  /** Apply a category change immediately (used by nav and by scroll sync). */
  const applyIndex = useCallback(
    (next, dir) => {
      const clamped = Math.max(0, Math.min(COUNT - 1, next));
      if (clamped === activeRef.current) return;

      const actualDirection =
        dir ?? (clamped > activeRef.current ? 1 : -1);
      activeRef.current = clamped;
      setActive(clamped);
      setDirection(actualDirection);
      startDrive();
    },
    [startDrive],
  );

  /* Scroll drives the carousel. Programmatic navigation sets targetRef so
     intermediate scroll positions do not replay categories on the way. */
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const computed = Math.max(
      0,
      Math.min(COUNT - 1, Math.floor(progress * COUNT + 0.00001)),
    );

    if (targetRef.current !== null) {
      if (computed === targetRef.current) targetRef.current = null;
      return;
    }

    if (computed !== activeRef.current) {
      applyIndex(computed, computed > activeRef.current ? 1 : -1);
    }
  });

  /* The first car drives in the moment the pinned stage enters the viewport. */
  useEffect(() => {
    const node = pinRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          startDrive();
          observer.disconnect();
        }
      },
      { threshold: 0.42 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [startDrive]);

  useEffect(
    () => () => {
      window.clearTimeout(driveTimerRef.current);
      window.clearTimeout(lockTimerRef.current);
    },
    [],
  );

  /* If the visitor takes back control mid-scroll, stop suppressing sync. */
  useEffect(() => {
    const release = () => {
      targetRef.current = null;
    };
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    return () => {
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
    };
  }, []);

  /** Scroll to the boundary of a category, then let scroll sync confirm it. */
  const goTo = useCallback(
    (next) => {
      const section = sectionRef.current;
      if (!section || navLocked) return;

      const clamped = Math.max(0, Math.min(COUNT - 1, next));
      if (clamped === activeRef.current) return;

      const dir = clamped > activeRef.current ? 1 : -1;
      const scrollable = Math.max(
        1,
        section.offsetHeight - window.innerHeight,
      );
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      // Land slightly after the boundary that activates this category.
      const progress = (clamped + 0.06) / COUNT;
      const targetY = sectionTop + progress * scrollable;

      targetRef.current = clamped;
      activeRef.current = clamped;
      setActive(clamped);
      setDirection(dir);
      startDrive();

      if (window.__lenis) {
        window.__lenis.scrollTo(targetY, { duration: 1.15 });
      } else {
        // Reduced motion: jump straight to the boundary.
        scrollTo(targetY);
      }
    },
    [navLocked, scrollTo, startDrive],
  );

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeRef.current + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeRef.current - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(COUNT - 1);
    }
  };

  const onTouchStart = (event) => {
    const touch = event.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event) => {
    if (!touchRef.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchRef.current.x;
    const dy = touch.clientY - touchRef.current.y;
    touchRef.current = null;

    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      goTo(activeRef.current + (dx < 0 ? 1 : -1));
    }
  };

  const category = CATEGORIES[active];
  const motionCustom = { direction, mobile: isMobile };
  const prevDisabled = active === 0 || navLocked;
  const nextDisabled = active === COUNT - 1 || navLocked;

  return (
    <section
      ref={sectionRef}
      id="collection"
      className="category-section"
      style={{ height: `${(COUNT + 1) * 100}svh` }}
      aria-labelledby="collection-heading"
    >
      <h2 id="collection-heading" className="sr-only">
        Коллекция VERDE MOTORS: категории автомобилей
      </h2>

      <div
        ref={pinRef}
        className="category-pin"
        role="group"
        aria-roledescription="карусель"
        aria-label="Категории автомобилей. Переключайте стрелками влево и вправо, свайпом или прокруткой."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Giant outlined category word sits behind the car */}
        <div className="category-ghost-wrap" aria-hidden="true">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={category.id}
              className="category-ghost"
              initial={{ opacity: 0, y: 44, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -44, scale: 1.035 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              {category.english}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="category-floor" aria-hidden="true" />

        {/* Car slot: outer box handles centering, inner motion handles driving */}
        <div className="category-car-slot" aria-hidden="true">
          <AnimatePresence initial={false} custom={motionCustom}>
            {started && (
              <motion.div
                key={category.id}
                custom={motionCustom}
                variants={carVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="category-car-motion"
              >
                <SpeedStreaks direction={direction} />

                <motion.span
                  className="category-trail"
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{
                    scaleX: [0, 1, 0.72, 0],
                    opacity: [0, 0.95, 0.4, 0],
                  }}
                  transition={{
                    duration: 1.45,
                    times: [0, 0.48, 0.76, 1],
                    ease: EASE,
                  }}
                />
                <motion.span
                  className="category-trail category-trail--soft"
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{
                    scaleX: [0, 1, 0.6, 0],
                    opacity: [0, 0.8, 0.3, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    times: [0, 0.5, 0.78, 1],
                    ease: EASE,
                  }}
                />

                {/* Braking pitch: nose dips, body settles with a slight rebound */}
                <motion.div
                  className="category-car-body"
                  initial={{ rotate: 0, y: 0 }}
                  animate={{
                    rotate: [0, direction * -1.35, direction * 0.55, 0],
                    y: [0, 8, -3, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    times: [0, 0.5, 0.78, 1],
                    ease: EASE,
                  }}
                >
                  <div className="category-car">
                    <CarIllustration
                      variant={category.car.variant}
                      color={category.car.body}
                      wheels={category.car.wheels}
                      driving={driving}
                      beam
                    />
                  </div>
                </motion.div>

                <DustBurst seed={active + 3} direction={direction} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="container-verde category-hud">
          <div className="category-top">
            <p className="eyebrow">
              Коллекция <span className="text-bone/25">/ 04 категории</span>
            </p>
            <p className="category-top__center eyebrow">
              <span className="brand-mark__dot" aria-hidden="true" />
              Скролл · Свайп · ← →
            </p>
            <p className="eyebrow category-count" aria-hidden="true">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={active}
                  className="category-count__current"
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  {String(active + 1).padStart(2, "0")}
                </motion.span>
              </AnimatePresence>
              <span className="text-bone/25"> / 04</span>
            </p>
          </div>

          <div className="category-info">
            <div className="category-title-wrap">
              <motion.p
                key={`${active}-eyebrow`}
                className="eyebrow eyebrow--acid"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
              >
                {category.index} — {category.eyebrow}
              </motion.p>

              <div className="category-name-mask">
                <motion.h3
                  key={`${active}-name`}
                  className="category-name"
                  initial={{ y: "114%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.05, ease: EASE, delay: 0.12 }}
                >
                  {category.label}
                </motion.h3>
              </div>

              <motion.p
                key={`${active}-model`}
                className="category-model"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.32 }}
              >
                {category.model}
              </motion.p>
            </div>

            <motion.div
              key={`${active}-desc`}
              className="category-desc-wrap"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, ease: EASE, delay: 0.3 }}
            >
              <p className="category-tagline">{category.tagline}</p>
              <p className="category-desc">{category.description}</p>
            </motion.div>

            <div className="category-info__right">
              <div className="category-stats">
                {category.stats.map((stat, index) => (
                  <div key={`${active}-${stat.label}`} className="category-stat">
                    <div className="category-stat__value">
                      <CountUp
                        value={stat.value}
                        decimals={stat.decimals ?? 0}
                        runKey={active * 10 + index}
                        play={started}
                        duration={1.25}
                      />
                      <span className="category-stat__suffix">
                        {stat.suffix}
                      </span>
                    </div>
                    <div className="category-stat__label">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="category-controls">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => goTo(active - 1)}
                  disabled={prevDisabled}
                  aria-label="Предыдущая категория"
                  data-cursor-label="Назад"
                >
                  <ArrowIcon direction="left" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => goTo(active + 1)}
                  disabled={nextDisabled}
                  aria-label="Следующая категория"
                  data-cursor-label="Далее"
                >
                  <ArrowIcon direction="right" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Vertical category selector */}
        <div
          className="category-index-rail"
          role="tablist"
          aria-label="Выбор категории"
        >
          {CATEGORIES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-label={`${String(index + 1).padStart(2, "0")} — ${item.label}`}
              data-active={active === index}
              disabled={navLocked}
              onClick={() => goTo(index)}
            >
              <span className="sr-only">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="category-progress" aria-hidden="true">
          <motion.span
            className="category-progress__fill"
            style={{ scaleX: scrollYProgress }}
          />
        </div>

        <p className="sr-only" aria-live="polite">
          Категория {active + 1} из {COUNT}: {category.label}, модель{" "}
          {category.model}. {category.tagline}
        </p>
      </div>
    </section>
  );
}
