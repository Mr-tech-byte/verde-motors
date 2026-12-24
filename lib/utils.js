/**
 * Small shared helpers. Kept framework-free so they can be used in
 * server components and inside animation calculations alike.
 */

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/** Lighten (positive) or darken (negative) a hex colour by a percentage. */
export function shade(hex, percent) {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  const number = parseInt(full, 16);
  const amount = Math.round(2.55 * percent);
  const r = Math.max(0, Math.min(255, (number >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((number >> 8) & 0x00ff) + amount));
  const b = Math.max(0, Math.min(255, (number & 0x0000ff) + amount));

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/** Deterministic pseudo-random value, so SSR and client particles match. */
export function seeded(index, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export const EASE = [0.16, 1, 0.3, 1];
export const EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
