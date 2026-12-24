"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { NAV_LINKS, SHOWROOM } from "@/lib/data";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { FadeUp } from "@/components/Reveal";

const SOCIALS = [
  { label: "Telegram", href: "https://t.me/verdemotors" },
  { label: "Instagram", href: "https://www.instagram.com/verdemotors" },
  { label: "YouTube", href: "https://www.youtube.com/@verdemotors" },
];

/**
 * Footer wordmark parallax: as the last viewport scrolls away the giant
 * "VERDE MOTORS" drifts down and is clipped by its overflow-hidden box,
 * literally sinking behind the bottom edge.
 */
export default function Footer() {
  const footerRef = useRef(null);
  const { scrollTo } = useSmoothScroll();
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], ["-2%", "38%"]);

  const go = (event, href) => {
    event.preventDefault();
    scrollTo(href, { duration: 1.3 });
  };

  return (
    <footer ref={footerRef} className="footer" aria-label="Подвал сайта">
      <div className="container-verde">
        <div className="footer-top">
          <div>
            <FadeUp>
              <p className="eyebrow eyebrow--acid mb-5">
                VERDE MOTORS / Private showroom
              </p>
              <p className="footer-heading">
                Автомобили для тех, кто <em>слышит</em> тишину.
              </p>
            </FadeUp>
          </div>

          <FadeUp delay={0.08}>
            <p className="footer-col__title">Шоурум</p>
            <p className="footer-link">
              {SHOWROOM.city}, {SHOWROOM.address}
            </p>
            <p className="footer-link">Ежедневно 10:00 — 21:00</p>
            <a
              className="footer-link"
              href={`tel:${SHOWROOM.phone.replace(/\s/g, "")}`}
            >
              {SHOWROOM.phone}
            </a>
            <a className="footer-link" href={`mailto:${SHOWROOM.email}`}>
              {SHOWROOM.email}
            </a>
          </FadeUp>

          <FadeUp delay={0.14}>
            <p className="footer-col__title">Навигация</p>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="footer-link"
                onClick={(event) => go(event, link.href)}
              >
                {link.label}
              </a>
            ))}
          </FadeUp>
        </div>
      </div>

      <div className="footer-wordmark-wrap" aria-hidden="true">
        <motion.div
          className="footer-wordmark"
          style={{ x: "-50%", y: wordmarkY }}
        >
          <span>VERDE</span>
          <span className="footer-wordmark__outline">MOTORS</span>
        </motion.div>
      </div>
      <p className="sr-only">VERDE MOTORS</p>

      <div className="container-verde">
        <div className="footer-bottom">
          <span>© 2026 VERDE MOTORS. Все права защищены.</span>
          <div className="footer-socials">
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                {social.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <button
            type="button"
            className="footer-back"
            onClick={() => scrollTo(0, { duration: 1.5 })}
            data-cursor-label="Наверх"
          >
            Наверх <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
