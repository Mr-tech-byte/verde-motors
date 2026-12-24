"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  COLORS,
  CONFIGURATOR_MODELS,
  WHEELS,
} from "@/lib/data";
import { EASE, formatPrice } from "@/lib/utils";
import CarIllustration from "@/components/CarIllustration";
import Magnetic from "@/components/Magnetic";
import { FadeUp, MaskLine } from "@/components/Reveal";

/** Tiny technical drawing of each wheel option. */
function WheelGlyph({ type }) {
  const spokes = Array.from({ length: 5 });
  return (
    <svg
      viewBox="0 0 44 44"
      width="38"
      height="38"
      className="wheel-glyph"
      aria-hidden="true"
    >
      <circle cx="22" cy="22" r="20" fill="#0b0c0b" stroke="#2c302d" strokeWidth="2" />
      <circle
        className="wheel-glyph__rim"
        cx="22"
        cy="22"
        r="13"
        fill="#111312"
        stroke="#9aa19b"
        strokeWidth="1.8"
      />
      <g stroke="#c3cac4" strokeLinecap="round">
        {type === "aero" &&
          spokes.map((_, index) => (
            <line
              key={index}
              x1="22"
              y1="22"
              x2="22"
              y2="10"
              strokeWidth="3.2"
              transform={`rotate(${index * 72} 22 22)`}
            />
          ))}
        {type === "turbine" &&
          Array.from({ length: 10 }).map((_, index) => (
            <line
              key={index}
              x1="22"
              y1="20.5"
              x2="22"
              y2="10"
              strokeWidth="1.15"
              transform={`rotate(${index * 36} 22 22)`}
            />
          ))}
        {type === "forged" &&
          spokes.map((_, index) => (
            <g key={index} transform={`rotate(${index * 72} 22 22)`}>
              <line x1="20.5" y1="21" x2="20.5" y2="10" strokeWidth="1.4" />
              <line x1="23.5" y1="21" x2="23.5" y2="10" strokeWidth="1.4" />
            </g>
          ))}
      </g>
      <circle cx="22" cy="22" r="2.8" fill="#B6FF00" />
    </svg>
  );
}

/**
 * Live configurator.
 * Body colour and wheels are plain React state: the vector paint updates on
 * the same frame as the click, while a remounted `.paint-wave` sweeps a band
 * of green studio light across the car to sell the change.
 */
export default function Configurator({
  modelId,
  onModelChange,
  onTestDrive,
}) {
  const [internalModelId, setInternalModelId] = useState(
    modelId || CONFIGURATOR_MODELS[0].id,
  );
  const activeModelId = modelId ?? internalModelId;
  const model =
    CONFIGURATOR_MODELS.find((item) => item.id === activeModelId) ||
    CONFIGURATOR_MODELS[0];

  const [colorId, setColorId] = useState(model.defaultColorId);
  const [wheelsId, setWheelsId] = useState(model.defaultWheelsId);
  const [waveKey, setWaveKey] = useState(0);

  // A new model arrives with its launch colour and wheel set.
  useEffect(() => {
    const next =
      CONFIGURATOR_MODELS.find((item) => item.id === activeModelId) ||
      CONFIGURATOR_MODELS[0];
    setColorId(next.defaultColorId);
    setWheelsId(next.defaultWheelsId);
    setWaveKey(0);
  }, [activeModelId]);

  const color = COLORS.find((item) => item.id === colorId) || COLORS[0];
  const wheels = WHEELS.find((item) => item.id === wheelsId) || WHEELS[0];
  const total = model.base + color.price + wheels.price;

  const selectModel = (id) => {
    if (id === activeModelId) return;
    setInternalModelId(id);
    onModelChange?.(id);
  };

  const selectColor = (nextId) => {
    if (nextId === colorId) return;
    setColorId(nextId);
    setWaveKey((value) => value + 1);
  };

  return (
    <section
      id="configurator"
      className="configurator"
      aria-labelledby="configurator-title"
    >
      <div className="container-verde">
        <div className="configurator-head">
          <div>
            <FadeUp>
              <p className="eyebrow eyebrow--acid mb-5">
                Конфигуратор <span className="text-bone/30">/ ателье онлайн</span>
              </p>
            </FadeUp>
            <h2 id="configurator-title" className="section-title">
              <MaskLine>Ваш VERDE</MaskLine>
              <MaskLine delay={0.08}>
                <em>в деталях</em>
              </MaskLine>
            </h2>
          </div>
          <FadeUp className="configurator-head__aside" delay={0.16}>
            <p className="section-lede">
              Выберите модель, оттенок кузова и ковку дисков. Кузов
              перекрашивается мгновенно, а итоговая стоимость пересчитывается
              без задержек.
            </p>
          </FadeUp>
        </div>

        <div className="configurator-grid">
          <FadeUp className="configurator-visual" amount={0.15} distance={36}>
            <div className="configurator-visual__meta">
              <i aria-hidden="true" />
              Live preview / {model.name}
            </div>
            <div className="configurator-visual__code" aria-hidden="true">
              V—{model.id.replace("-", "").toUpperCase()}
            </div>

            <div className="configurator-reflection" aria-hidden="true">
              <CarIllustration
                variant={model.variant}
                color={color.value}
                wheels={wheelsId}
              />
            </div>

            <motion.div
              key={activeModelId}
              className="configurator-car"
              initial={{ opacity: 0, x: 46 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <CarIllustration
                variant={model.variant}
                color={color.value}
                wheels={wheelsId}
                beam
                label={`${model.name}, цвет ${color.name}, диски ${wheels.name}`}
              />
            </motion.div>

            {waveKey > 0 && (
              <div className="paint-wave" key={waveKey} aria-hidden="true" />
            )}

            <div className="configurator-visual__specs">
              <span>{model.power} л.с.</span>
              <span>
                {String(model.acceleration).replace(".", ",")} с до 100
              </span>
              <span>{model.range} км запаса</span>
            </div>
          </FadeUp>

          <FadeUp className="configurator-panel" delay={0.12} distance={36}>
            <div>
              <div className="config-label">
                <span>Модель</span>
                <strong>{model.name}</strong>
              </div>
              <div
                className="config-model-tabs"
                role="group"
                aria-label="Выбор модели"
              >
                {CONFIGURATOR_MODELS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="config-model-tab"
                    data-active={item.id === activeModelId}
                    aria-pressed={item.id === activeModelId}
                    onClick={() => selectModel(item.id)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="config-label">
                <span>Цвет кузова</span>
                <strong aria-live="polite">
                  {color.name}
                  {color.price > 0 ? ` · +${formatPrice(color.price)}` : ""}
                </strong>
              </div>
              <div
                className="color-options"
                role="group"
                aria-label="Цвет кузова"
              >
                {COLORS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="swatch"
                    style={{ "--swatch": item.value }}
                    data-active={item.id === colorId}
                    aria-pressed={item.id === colorId}
                    aria-label={`${item.name}${
                      item.price > 0
                        ? `, доплата ${formatPrice(item.price)}`
                        : ""
                    }`}
                    title={item.name}
                    onClick={() => selectColor(item.id)}
                    data-cursor-label="Цвет"
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="config-label">
                <span>Колёса</span>
                <strong>{wheels.name}</strong>
              </div>
              <div
                className="wheel-options"
                role="group"
                aria-label="Диски"
              >
                {WHEELS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="wheel-option"
                    data-active={item.id === wheelsId}
                    aria-pressed={item.id === wheelsId}
                    onClick={() => setWheelsId(item.id)}
                  >
                    <WheelGlyph type={item.id} />
                    <span>
                      <span className="wheel-option__name">{item.name}</span>
                      <span
                        className="wheel-option__detail"
                        style={{ display: "block" }}
                      >
                        {item.detail}
                        {item.price > 0 ? ` · +${formatPrice(item.price)}` : ""}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="config-total">
              <div>
                <div className="config-total__label">
                  Итоговая комплектация
                </div>
                <motion.div
                  key={total}
                  className="config-total__price"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  aria-live="polite"
                >
                  {formatPrice(total)}
                </motion.div>
              </div>
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  className="btn btn--acid config-cta"
                  onClick={() => onTestDrive?.(model.name)}
                  data-cursor-label="Тест-драйв"
                >
                  Записаться на тест-драйв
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
                </button>
              </Magnetic>
            </div>

            <p className="config-note">
              Депозит возвращается в течение 14 дней. Персональный менеджер
              свяжется с вами в течение 15 минут в рабочее время шоурума.
            </p>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
