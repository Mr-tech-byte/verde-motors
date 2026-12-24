"use client";

import { motion, useSpring, useScroll } from "framer-motion";

/** Hairline at the bottom of the viewport that fills as the page is read. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
    restDelta: 0.001,
  });

  return (
    <div className="page-progress" aria-hidden="true">
      <motion.div className="page-progress__fill" style={{ scaleX }} />
    </div>
  );
}
