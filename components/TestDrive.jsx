"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CONFIGURATOR_MODELS, SHOWROOM } from "@/lib/data";
import { EASE } from "@/lib/utils";
import Magnetic from "@/components/Magnetic";
import { FadeUp, MaskLine } from "@/components/Reveal";

const MODEL_NAMES = CONFIGURATOR_MODELS.map((model) => model.name);

const EMPTY_FORM = {
  name: "",
  phone: "",
  model: MODEL_NAMES[0],
  date: "",
  consent: false,
};

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
}

/** Today's date as YYYY-MM-DD in the visitor's local timezone. */
function localToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function SpeakerIcon({ on }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 6h2.2L8 3.2v9.6L4.7 10H2.5V6Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {on ? (
        <>
          <path
            d="M10.4 5.6a3.4 3.4 0 0 1 0 4.8M12.2 4a5.8 5.8 0 0 1 0 8"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="m10.6 6.2 3 3.6M13.6 6.2l-3 3.6"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/**
 * Synthesised engine note via Web Audio. No audio files are shipped and
 * nothing plays until the visitor explicitly presses the sound button.
 */
function useEngineSound() {
  const [soundOn, setSoundOn] = useState(false);
  const ctxRef = useRef(null);
  const stopTimerRef = useRef(0);

  const stop = useCallback(() => {
    window.clearTimeout(stopTimerRef.current);
    const ctx = ctxRef.current;
    ctxRef.current = null;
    setSoundOn(false);
    if (ctx) {
      ctx.close().catch(() => {});
    }
  }, []);

  const play = useCallback(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    stop();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const now = ctx.currentTime;

    // Master envelope: ignition swell, settle to idle, fade out.
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.22, now + 0.22);
    master.gain.setValueAtTime(0.22, now + 1.55);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    master.connect(ctx.destination);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.Q.value = 2.4;
    lowpass.frequency.setValueAtTime(170, now);
    lowpass.frequency.exponentialRampToValueAtTime(820, now + 1.0);
    lowpass.frequency.exponentialRampToValueAtTime(280, now + 2.6);
    lowpass.connect(master);

    // Two detuned oscillators make the low rumble.
    const engineGain = ctx.createGain();
    engineGain.gain.value = 0.58;
    engineGain.connect(lowpass);

    const low = ctx.createOscillator();
    low.type = "sawtooth";
    low.frequency.setValueAtTime(34, now);
    low.frequency.exponentialRampToValueAtTime(96, now + 0.95);
    low.frequency.exponentialRampToValueAtTime(58, now + 2.5);
    low.detune.value = -7;
    low.connect(engineGain);

    const high = ctx.createOscillator();
    high.type = "square";
    high.frequency.setValueAtTime(17, now);
    high.frequency.exponentialRampToValueAtTime(48, now + 0.95);
    high.frequency.exponentialRampToValueAtTime(29, now + 2.5);
    const highGain = ctx.createGain();
    highGain.gain.value = 0.16;
    high.connect(highGain);
    highGain.connect(lowpass);

    // Fast firing-pulse modulation gives the engine its texture.
    const lfo = ctx.createOscillator();
    lfo.type = "triangle";
    lfo.frequency.setValueAtTime(18, now);
    lfo.frequency.linearRampToValueAtTime(34, now + 1.0);
    lfo.frequency.linearRampToValueAtTime(22, now + 2.5);
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 7;
    lfo.connect(lfoGain);
    lfoGain.connect(low.frequency);

    // A touch of filtered noise = induction / exhaust air.
    const noiseBuffer = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * 3),
      ctx.sampleRate,
    );
    const data = noiseBuffer.getChannelData(0);
    for (let index = 0; index < data.length; index += 1) {
      data[index] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseBand = ctx.createBiquadFilter();
    noiseBand.type = "bandpass";
    noiseBand.frequency.value = 420;
    noiseBand.Q.value = 0.8;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.045;
    noise.connect(noiseBand);
    noiseBand.connect(noiseGain);
    noiseGain.connect(master);

    const stopAt = now + 2.9;
    [low, high, lfo, noise].forEach((node) => {
      node.start(now);
      node.stop(stopAt);
    });

    low.onended = () => {
      if (ctxRef.current === ctx) {
        ctxRef.current = null;
        setSoundOn(false);
        ctx.close().catch(() => {});
      }
    };

    stopTimerRef.current = window.setTimeout(() => {
      if (ctxRef.current === ctx) stop();
    }, 3100);
    setSoundOn(true);
  }, [stop]);

  useEffect(
    () => () => {
      window.clearTimeout(stopTimerRef.current);
      ctxRef.current?.close().catch(() => {});
    },
    [],
  );

  const toggle = useCallback(() => {
    if (ctxRef.current) stop();
    else play();
  }, [play, stop]);

  return { soundOn, toggle, stop };
}

export default function TestDrive({
  selectedModel = MODEL_NAMES[0],
  requestToken = 0,
}) {
  const [form, setForm] = useState({ ...EMPTY_FORM, model: selectedModel });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success
  const [minDate, setMinDate] = useState("");
  const [submitted, setSubmitted] = useState(null);

  const formRef = useRef(null);
  const successRef = useRef(null);
  const focusNameOnMountRef = useRef(false);
  const sendTimerRef = useRef(0);
  const nameInputRef = useRef(null);
  const { soundOn, toggle, stop } = useEngineSound();

  // `min` for the date input is only known on the client.
  useEffect(() => {
    setMinDate(localToday());
    return () => window.clearTimeout(sendTimerRef.current);
  }, []);

  // A configurator CTA sends its model here and starts a fresh request.
  useEffect(() => {
    if (requestToken > 0) {
      stop();
      focusNameOnMountRef.current = false;
      setStatus("idle");
      setSubmitted(null);
      setErrors({});
      setForm({
        ...EMPTY_FORM,
        model: MODEL_NAMES.includes(selectedModel)
          ? selectedModel
          : MODEL_NAMES[0],
      });
      return;
    }

    if (selectedModel && MODEL_NAMES.includes(selectedModel)) {
      setForm((previous) => ({ ...previous, model: selectedModel }));
    }
  }, [selectedModel, requestToken, stop]);

  // The confirmation mounts only after the form has finished exiting, so a
  // plain effect on `status` would run too early. A callback ref focuses the
  // panel on the exact render it appears in.
  const setSuccessRef = useCallback((node) => {
    successRef.current = node;
    if (node) node.focus({ preventScroll: true });
  }, []);

  // Same idea for the name field after "Новая запись": the form remounts
  // once the confirmation has left, then focus lands on the first field.
  const attachFormRef = useCallback((node) => {
    formRef.current = node;
    if (node && focusNameOnMountRef.current) {
      focusNameOnMountRef.current = false;
      nameInputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const firstErrorFocus = (nextErrors) => {
    const order = ["name", "phone", "model", "date", "consent"];
    const first = order.find((key) => nextErrors[key]);
    if (first && formRef.current?.elements[first]) {
      formRef.current.elements[first].focus();
    }
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Укажите имя";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10) next.phone = "Укажите телефон в формате +7";
    if (!MODEL_NAMES.includes(form.model)) next.model = "Выберите модель";
    if (!form.date) {
      next.date = "Выберите дату";
    } else if (minDate && form.date < minDate) {
      next.date = "Эта дата уже прошла";
    }
    if (!form.consent) next.consent = "Нужно согласие на обработку данных";
    return next;
  };

  const updateField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (status === "sending") return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      firstErrorFocus(nextErrors);
      return;
    }

    const snapshot = {
      name: form.name.trim(),
      model: form.model,
      date: form.date,
    };
    setStatus("sending");
    window.clearTimeout(sendTimerRef.current);
    sendTimerRef.current = window.setTimeout(() => {
      setSubmitted(snapshot);
      setStatus("success");
    }, 1300);
  };

  const resetForm = () => {
    stop();
    focusNameOnMountRef.current = true;
    setStatus("idle");
    setSubmitted(null);
    setErrors({});
    setForm((previous) => ({
      ...EMPTY_FORM,
      model: previous.model || MODEL_NAMES[0],
    }));
  };

  const dateLabel = useMemo(
    () => (submitted ? formatDate(submitted.date) : ""),
    [submitted],
  );

  return (
    <section
      id="test-drive"
      className="test-drive"
      aria-labelledby="test-drive-title"
    >
      <div className="container-verde">
        <div className="test-drive__heading">
          <div>
            <FadeUp>
              <p className="eyebrow eyebrow--acid mb-5">
                Тест-драйв <span className="text-bone/30">/ без обязательств</span>
              </p>
            </FadeUp>
            <h2 id="test-drive-title" className="section-title">
              <MaskLine>Ощутите</MaskLine>
              <MaskLine delay={0.08}>
                <em>тишину</em>
              </MaskLine>
            </h2>
          </div>
          <FadeUp delay={0.16}>
            <p className="section-lede">
              45 минут за рулём выбранной модели. Маршрут построим вокруг
              Барвихи — или просто дадим дороге говорить за нас.
            </p>
          </FadeUp>
        </div>
      </div>

      <div className="container-verde">
        {/* White panel rises like a hood opening in reverse. */}
        <motion.div
          className="hood-panel"
          initial={{
            y: 170,
            rotateX: 22,
            transformPerspective: 1400,
            opacity: 0.35,
          }}
          whileInView={{
            y: 0,
            rotateX: 0,
            transformPerspective: 1400,
            opacity: 1,
          }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 1.25, ease: EASE }}
        >
          <p className="sr-only" role="status">
            {status === "sending"
              ? "Отправляем заявку"
              : status === "success"
                ? "Заявка отправлена. Двигатель запущен."
                : ""}
          </p>

          <AnimatePresence mode="wait" initial={false}>
            {status === "success" && submitted ? (
              <motion.div
                key="ignition"
                ref={setSuccessRef}
                className="ignition"
                tabIndex={-1}
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <div className="key-stage" aria-hidden="true">
                  <span className="key-stage__halo" />
                  <span className="key-stage__halo key-stage__halo--two" />
                  <svg
                    className="key-svg"
                    viewBox="0 0 120 200"
                    fill="none"
                  >
                    <defs>
                      <linearGradient
                        id="td-key-metal"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#0a0a0a" />
                        <stop offset="28%" stopColor="#5f6661" />
                        <stop offset="50%" stopColor="#141414" />
                        <stop offset="76%" stopColor="#9aa29c" />
                        <stop offset="100%" stopColor="#161616" />
                      </linearGradient>
                    </defs>
                    <rect
                      x="20"
                      y="10"
                      width="80"
                      height="62"
                      rx="26"
                      fill="#101010"
                      stroke="url(#td-key-metal)"
                      strokeWidth="7"
                    />
                    <circle
                      cx="60"
                      cy="41"
                      r="13"
                      fill="#EDEDED"
                      stroke="#2b2b2b"
                      strokeWidth="2"
                    />
                    <circle cx="60" cy="41" r="4.5" fill="#B6FF00" />
                    <rect
                      x="46"
                      y="70"
                      width="28"
                      height="112"
                      rx="7"
                      fill="url(#td-key-metal)"
                    />
                    <rect
                      x="51"
                      y="78"
                      width="5"
                      height="96"
                      rx="2.5"
                      fill="#ffffff"
                      opacity="0.32"
                    />
                    <path
                      d="M74 138h22v18H74M74 164h16v14H74"
                      stroke="url(#td-key-metal)"
                      strokeWidth="10"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    <rect
                      x="46"
                      y="92"
                      width="28"
                      height="6"
                      rx="3"
                      fill="#0a0a0a"
                    />
                    <rect
                      x="46"
                      y="102"
                      width="28"
                      height="6"
                      rx="3"
                      fill="#B6FF00"
                      opacity="0.88"
                    />
                  </svg>
                </div>

                <div>
                  <p className="ignition__eyebrow">
                    <i aria-hidden="true" />
                    Двигатель запущен / {submitted.model}
                  </p>
                  <h3 className="ignition__title">
                    Ключ
                    <br />
                    у вас.
                  </h3>
                  <p className="ignition__text">
                    {submitted.name}, спасибо. {submitted.model} уже
                    прогревается, а персональный менеджер VERDE свяжется с
                    вами в течение 15 минут, чтобы подтвердить тест-драйв
                    {dateLabel ? ` на ${dateLabel}` : ""}. Номер заявки{" "}
                    <span className="mono">VM-2026-0417</span>.
                  </p>
                  <div className="ignition__actions">
                    <button
                      type="button"
                      className="sound-btn"
                      data-on={soundOn}
                      aria-pressed={soundOn}
                      onClick={toggle}
                    >
                      <SpeakerIcon on={soundOn} />
                      {soundOn ? "Остановить звук" : "Слушать двигатель"}
                    </button>
                    <button
                      type="button"
                      className="btn btn--dark"
                      onClick={resetForm}
                    >
                      Новая запись
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <div className="td-form-head">
                  <div>
                    <p className="eyebrow td-form-kicker">
                      Персональная запись
                    </p>
                    <h3 className="td-form-title">
                      Забронируйте тест-драйв
                    </h3>
                  </div>
                  <div className="td-form-hint">
                    <span className="td-form-hint__dot" aria-hidden="true" />
                    <span>
                      {SHOWROOM.city}, {SHOWROOM.address}
                      <br />
                      Ответим в течение 15 минут
                    </span>
                  </div>
                </div>

                <form
                  ref={attachFormRef}
                  className="test-form"
                  noValidate
                  onSubmit={onSubmit}
                >
                  <div
                    className={`field ${errors.name ? "field--error" : ""}`}
                  >
                    <label htmlFor="td-name">Ваше имя</label>
                    <input
                      ref={nameInputRef}
                      id="td-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Александр"
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "td-name-error" : undefined}
                      required
                    />
                    {errors.name && (
                      <span id="td-name-error" className="field__error">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div
                    className={`field ${errors.phone ? "field--error" : ""}`}
                  >
                    <label htmlFor="td-phone">Телефон</label>
                    <input
                      id="td-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+7 900 000 00 00"
                      value={form.phone}
                      onChange={(event) =>
                        updateField("phone", event.target.value)
                      }
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "td-phone-error" : undefined
                      }
                      required
                    />
                    {errors.phone && (
                      <span id="td-phone-error" className="field__error">
                        {errors.phone}
                      </span>
                    )}
                  </div>

                  <div
                    className={`field ${errors.model ? "field--error" : ""}`}
                  >
                    <label htmlFor="td-model">Модель</label>
                    <select
                      id="td-model"
                      name="model"
                      value={form.model}
                      onChange={(event) =>
                        updateField("model", event.target.value)
                      }
                      aria-invalid={Boolean(errors.model)}
                      aria-describedby={
                        errors.model ? "td-model-error" : undefined
                      }
                    >
                      {MODEL_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    {errors.model && (
                      <span id="td-model-error" className="field__error">
                        {errors.model}
                      </span>
                    )}
                  </div>

                  <div
                    className={`field ${errors.date ? "field--error" : ""}`}
                  >
                    <label htmlFor="td-date">Удобная дата</label>
                    <input
                      id="td-date"
                      name="date"
                      type="date"
                      min={minDate || undefined}
                      value={form.date}
                      onChange={(event) =>
                        updateField("date", event.target.value)
                      }
                      aria-invalid={Boolean(errors.date)}
                      aria-describedby={errors.date ? "td-date-error" : undefined}
                      required
                    />
                    {errors.date && (
                      <span id="td-date-error" className="field__error">
                        {errors.date}
                      </span>
                    )}
                  </div>

                  <div
                    className={`field field--full ${
                      errors.consent ? "field--error" : ""
                    }`}
                  >
                    <label className="consent" htmlFor="td-consent">
                      <input
                        id="td-consent"
                        name="consent"
                        type="checkbox"
                        checked={form.consent}
                        onChange={(event) =>
                          updateField("consent", event.target.checked)
                        }
                        aria-invalid={Boolean(errors.consent)}
                        aria-describedby={
                          errors.consent ? "td-consent-error" : undefined
                        }
                      />
                      <span>
                        Согласен на обработку персональных данных и получение
                        информации о записи. Без спама и звонков без повода.
                      </span>
                    </label>
                    {errors.consent && (
                      <span id="td-consent-error" className="field__error">
                        {errors.consent}
                      </span>
                    )}
                  </div>

                  <div className="form-footer field--full">
                    <Magnetic strength={0.24}>
                      <button
                        type="submit"
                        className="submit-btn"
                        disabled={status === "sending"}
                        aria-busy={status === "sending"}
                        data-cursor-label="Запуск"
                      >
                        {status === "sending"
                          ? "Передаём ключи…"
                          : "Записаться на тест-драйв"}
                      </button>
                    </Magnetic>
                    <p className="form-note">
                      Нажимая кнопку, вы бронируете слот без предоплаты.
                      Подтверждение придёт по SMS.
                    </p>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
