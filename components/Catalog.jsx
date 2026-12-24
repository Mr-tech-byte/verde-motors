"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CATALOG,
  CATALOG_FILTERS,
  CATEGORY_LABELS,
} from "@/lib/data";
import { EASE, formatPrice } from "@/lib/utils";
import CarIllustration from "@/components/CarIllustration";
import { FadeUp, MaskLine } from "@/components/Reveal";

/**
 * Catalog with FLIP layout animation.
 * Filtering removes cards from the same motion tree; Framer Motion records
 * their old boxes and animates survivors to new positions (`layout`), while
 * `AnimatePresence mode="popLayout"` lets filtered-out cards leave cleanly.
 */
export default function Catalog({ onConfigure }) {
  const [filter, setFilter] = useState("all");
  const [filtering, setFiltering] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const models = useMemo(
    () =>
      filter === "all"
        ? CATALOG
        : CATALOG.filter((car) => car.category === filter),
    [filter],
  );

  const changeFilter = (next) => {
    if (next === filter) return;
    setFilter(next);
    setFiltering(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setFiltering(false), 650);
  };

  return (
    <section id="catalog" className="catalog" aria-labelledby="catalog-title">
      <div className="container-verde">
        <div className="catalog-header">
          <div>
            <FadeUp>
              <p className="eyebrow eyebrow--acid mb-5">
                Каталог <span className="text-bone/30">/ 08 автомобилей</span>
              </p>
            </FadeUp>
            <h2 id="catalog-title" className="section-title">
              <MaskLine>Выберите</MaskLine>
              <MaskLine delay={0.08}>
                <em>характер</em>
              </MaskLine>
            </h2>
          </div>
          <FadeUp className="catalog-header__side" delay={0.16}>
            <p className="section-lede">
              Каждый автомобиль в наличии в шоуруме и готов к тест-драйву.
              Наведите курсор, чтобы рассмотреть детали, или соберите
              комплектацию в конфигураторе.
            </p>
            <p className="catalog-plate">
              <span className="catalog-plate__dot" aria-hidden="true" />
              Обновлено сегодня
              <span className="font-mono text-[9px] tracking-[0.12em] text-bone/30">
                / 08
              </span>
            </p>
          </FadeUp>
        </div>

        <FadeUp className="catalog-toolbar" delay={0.08} distance={18}>
          <div
            className="filters"
            data-filtering={filtering}
            role="group"
            aria-label="Фильтр автомобилей по категории"
          >
            {CATALOG_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="filter-pill"
                data-active={filter === item.id}
                aria-pressed={filter === item.id}
                onClick={() => changeFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="catalog-count" aria-live="polite">
            Показано{" "}
            <span className="text-bone">
              {String(models.length).padStart(2, "0")}
            </span>{" "}
            из 08
          </p>
        </FadeUp>

        <motion.div layout className="catalog-grid">
          <AnimatePresence mode="popLayout" initial={false}>
            {models.map((car, index) => (
              <motion.article
                layout
                key={car.id}
                className="car-card"
                initial={{ opacity: 0, scale: 0.94, y: 26 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  scale: 0.93,
                  transition: { duration: 0.4, ease: EASE },
                }}
                whileHover={{
                  y: -8,
                  transition: { duration: 0.6, ease: EASE },
                }}
                transition={{
                  layout: { duration: 0.85, ease: EASE },
                  duration: 0.6,
                  ease: EASE,
                  delay: index * 0.035,
                }}
              >
                <span className="car-card__beam" aria-hidden="true" />

                <div className="car-card__top">
                  <span className="car-card__badge">
                    {car.badge || "В наличии"}
                  </span>
                  <span className="car-card__year">
                    {car.year} / {CATEGORY_LABELS[car.category]}
                  </span>
                </div>

                <div className="car-card__visual">
                  <CarIllustration
                    variant={car.variant}
                    color={car.body}
                    wheels={car.wheels}
                  />
                </div>

                <div className="car-card__bottom">
                  <p className="car-card__category">
                    {CATEGORY_LABELS[car.category]} / {car.variant}
                  </p>
                  <h3 className="car-card__name">{car.name}</h3>
                  <div className="car-card__meta">
                    <span className="car-card__price">
                      от {formatPrice(car.price)}
                    </span>
                    <span className="car-card__specs">
                      <span>{car.power} л.с.</span>
                      <span>{String(car.acceleration).replace(".", ",")} с</span>
                    </span>
                  </div>
                </div>

                <div className="car-card__action">
                  <button
                    type="button"
                    onClick={() => onConfigure?.(car)}
                    data-cursor-label="Собрать"
                    aria-label={`Сконфигурировать ${car.name}`}
                  >
                    Сконфигурировать
                    <span aria-hidden="true"> →</span>
                  </button>
                  <span>2026</span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {models.length === 0 && (
          <p className="catalog-empty">
            В этой категории пока нет автомобилей в наличии.
          </p>
        )}
      </div>
    </section>
  );
}
