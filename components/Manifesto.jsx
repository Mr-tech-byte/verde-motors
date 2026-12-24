import { Fragment } from "react";

const PHRASES = [
  "Скорость как ритуал",
  "Тишина как роскошь",
  "Свет как язык формы",
  "VERDE MOTORS",
];

function MarqueeHalf({ hidden = false }) {
  return (
    <div className="manifesto__group" aria-hidden={hidden || undefined}>
      {[...PHRASES, ...PHRASES].map((phrase, index) => (
        <Fragment key={`${phrase}-${index}`}>
          <span>{phrase}</span>
          <i aria-hidden="true" />
        </Fragment>
      ))}
    </div>
  );
}

/**
 * Infinite typographic ticker bridging the hero and the pinned carousel.
 * Pure CSS transform loop; stops for reduced-motion users.
 */
export default function Manifesto() {
  return (
    <section className="manifesto" aria-label="Манифест VERDE MOTORS">
      <div className="manifesto__track">
        <MarqueeHalf />
        <MarqueeHalf hidden />
      </div>
    </section>
  );
}
