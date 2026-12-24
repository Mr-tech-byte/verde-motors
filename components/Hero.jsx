"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import { EASE } from "@/lib/utils";
import { useSmoothScroll } from "@/components/SmoothScroll";
import Magnetic from "@/components/Magnetic";

// Three.js is split into its own chunk and only loads in the browser.
const HeroScene = dynamic(() => import("@/components/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="hero-scene-loading" aria-hidden="true">
      <span className="hero-scene-loading__ring" />
      <span className="eyebrow">Калибровка 3D / VERDE</span>
    </div>
  ),
});

const HEADLINE = [
  { text: "СКОРОСТЬ.", className: "hero-title__row" },
  { text: "ТИШИНА.", className: "hero-title__row hero-title__row--outline" },
  { text: "СВЕТ.", className: "hero-title__row hero-title__row--acid" },
];

const HERO_STATS = [
  { value: "2,4", unit: "с", label: "0–100 км/ч" },
  { value: "1020", unit: "л.с.", label: "Мощность" },
  { value: "620", unit: "км", label: "Запас хода" },
];

/**
 * Letter-by-letter masked reveal. Each glyph rises from below its own
 * clipping row with a small rotation, driven by Framer Motion.
 */
function AnimatedHeadline() {
  let globalIndex = 0;

  return (
    <h1 className="hero-title" aria-label="Скорость. Тишина. Свет.">
      {HEADLINE.map((row) => (
        <span key={row.text} className={row.className} aria-hidden="true">
          {row.text.split("").map((letter, index) => {
            const delay = 0.28 + globalIndex * 0.032;
            globalIndex += 1;
            return (
              <motion.span
                key={`${row.text}-${index}`}
                className="hero-title__letter"
                initial={{ y: "118%", rotate: 7, opacity: 0 }}
                animate={{ y: "0%", rotate: 0, opacity: 1 }}
                transition={{ duration: 1.15, ease: EASE, delay }}
              >
                {letter}
              </motion.span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollTo } = useSmoothScroll();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Light layer parallax: text drifts slower than the 3D stage.
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.1]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="hero"
      aria-labelledby="hero-title"
    >
      <div className="hero-hud hero-hud--one" aria-hidden="true" />
      <div className="hero-hud hero-hud--two" aria-hidden="true">
        <span className="hero-hud__cross" />
      </div>

      <motion.div
        className="hero-stage"
        style={{ y: stageY, scale: stageScale }}
      >
        <HeroScene />
      </motion.div>

      <div className="hero-side hero-side--left" aria-hidden="true">
        <span className="hero-side__line" />
        <span>25.6186° N — 55.2793° E</span>
      </div>
      <div className="hero-side hero-side--right" aria-hidden="true">
        <span>EST. 2026 — PRIVATE SHOWROOM</span>
        <span className="hero-side__line" />
      </div>

      <motion.div className="hero-copy" style={{ y: copyY }}>
        <div className="container-verde">
          <div className="hero-topline">
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.12 }}
            >
              Автомобильный дом нового поколения
            </motion.p>
            <motion.p
              className="eyebrow text-right"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            >
              Москва — Дубай
              <br />
              <span className="text-bone/30">Коллекция 2026</span>
            </motion.p>
          </div>
        </div>

        <div className="container-verde hero-middle">
          <motion.div
            id="hero-title"
            style={{ y: titleY, opacity: titleOpacity, pointerEvents: "none" }}
          >
            <AnimatedHeadline />
          </motion.div>

          <motion.div
            className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 1.28 }}
          >
            <Magnetic strength={0.22}>
              <a
                href="#collection"
                className="btn btn--acid"
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo("#collection");
                }}
                data-cursor-label="Смотреть"
              >
                Смотреть коллекцию
                <svg
                  className="btn__arrow"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 8h11M9 3.5 13.5 8 9 12.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </Magnetic>
            <Magnetic strength={0.2}>
              <a
                href="#configurator"
                className="btn btn--outline"
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo("#configurator");
                }}
                data-cursor-label="Собрать"
              >
                Собрать свой
              </a>
            </Magnetic>
          </motion.div>
        </div>

        <div className="container-verde">
          <motion.div
            className="hero-bottom"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: 1.05 }}
          >
            <p className="hero-lede">
              Мы не продаём автомобили. Мы подбираем характер: от трекового
              гиперкара до салона, в котором замолкает город.
            </p>

            <div className="hero-scroll hidden justify-center lg:flex">
              <span className="scroll-cue" aria-hidden="true">
                <span className="scroll-cue__line" />
                Скролл
              </span>
            </div>

            <div className="hero-stats">
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="hero-stat">
                  <div className="hero-stat__value">
                    {stat.value}
                    <span className="ml-1 font-mono text-[10px] tracking-normal text-acid">
                      {stat.unit}
                    </span>
                  </div>
                  <div className="hero-stat__label">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
