/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        display: ["'Syne'", "sans-serif"],
      },
      colors: {
        surface: {
          50:  "#f0f4ff",
          100: "#e0e9fe",
          900: "#0e1117",
          950: "#080b10",
        },
        brand: {
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
        },
        accent: "#38bdf8",
      },
      animation: {
        "slide-up":   "slideUp 0.25s ease-out",
        "fade-in":    "fadeIn 0.2s ease-out",
        "pulse-dot":  "pulseDot 1.4s ease-in-out infinite",
      },
      keyframes: {
        slideUp:   { "0%": { opacity: 0, transform: "translateY(12px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        fadeIn:    { "0%": { opacity: 0 },  "100%": { opacity: 1 } },
        pulseDot:  { "0%,80%,100%": { transform: "scale(0)" }, "40%": { transform: "scale(1)" } },
      },
    },
  },
  plugins: [],
};
