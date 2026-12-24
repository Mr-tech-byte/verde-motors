import "./globals.css";
import { Unbounded, Manrope, JetBrains_Mono } from "next/font/google";

const display = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "VERDE MOTORS — Скорость. Тишина. Свет.",
  description:
    "Премиальный автомобильный дом VERDE MOTORS. Спорт, электро, внедорожники и люкс. Конфигуратор, тест-драйв и коллекция автомобилей нового поколения.",
  keywords: [
    "VERDE MOTORS",
    "автомобильный салон",
    "премиальные автомобили",
    "электрокары",
    "тест-драйв",
    "конфигуратор",
  ],
  authors: [{ name: "VERDE MOTORS" }],
  openGraph: {
    title: "VERDE MOTORS — Скорость. Тишина. Свет.",
    description:
      "Интерактивный автомобильный дом будущего. Коллекция, конфигуратор и тест-драйв.",
    locale: "ru_RU",
    type: "website",
    siteName: "VERDE MOTORS",
  },
  twitter: {
    card: "summary_large_image",
    title: "VERDE MOTORS — Скорость. Тишина. Свет.",
    description:
      "Интерактивный автомобильный дом будущего. Коллекция, конфигуратор и тест-драйв.",
  },
};

export const viewport = {
  themeColor: "#0A0A0A",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="ru"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>
        {children}
        <div className="grain-overlay" aria-hidden="true" />
      </body>
    </html>
  );
}
