/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0A0A0A",
        graphite: "#141414",
        carbon: "#1B1B1B",
        bone: "#F5F5F5",
        cream: "#EDEDED",
        acid: "#B6FF00",
        emerald: "#00C853",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      transitionTimingFunction: {
        verde: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      screens: {
        "3xl": "1800px",
      },
    },
  },
  plugins: [],
};
