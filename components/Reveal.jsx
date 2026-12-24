"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/utils";

/** Soft rise-and-fade used for paragraphs, stats and section chrome. */
export function FadeUp({
  children,
  delay = 0,
  className,
  as = "div",
  amount = 0.25,
  distance = 30,
}) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.95, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}

/**
 * A single line of type that rises from behind an overflow-hidden mask.
 *
 * The viewport trigger lives on the un-clipped outer element. Observing the
 * inner line would never fire: it starts translated below the mask and is
 * therefore clipped out of the intersection root.
 */
export function MaskLine({ children, delay = 0, className = "" }) {
  return (
    <motion.span
      className="mask-line"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
    >
      <motion.span
        className={`mask-line__inner ${className}`}
        variants={{
          hidden: { y: "118%" },
          visible: { y: "0%" },
        }}
        transition={{ duration: 1.05, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}
