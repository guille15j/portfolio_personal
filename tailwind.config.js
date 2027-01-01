const plugin = require("tailwindcss/plugin");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./proyectos.html","./404.html","./identidad_tech.js","./proyectos.js","./public/fragments/*.html"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "bg-dark": "#000000",
        "bg-card": "#1c1c1e",
        "bg-elevated": "#2c2c2e",

        "text-main": "#f5f5f7",
        "text-muted": "#a1a1a6",
        "text-subtle": "#86868b",

        "state-error": "#ff453a",

        accent: "#2997ff",
        "accent-strong": "#0a84ff",
        ok: "#30d158",

        "line-subtle": "rgba(255, 255, 255, 0.12)",
        "line-strong": "rgba(255, 255, 255, 0.24)",
        "line-dark": "rgba(255, 255, 255, 0.08)",
      },
fontFamily: {
  display: ['"Sora"', "system-ui", "sans-serif"],
  body: ['"Geist"', "system-ui", "sans-serif"],
  mono: ['"Geist Mono"', "ui-monospace", "monospace"],
},
      spacing: {
        pad: "clamp(1.25rem, 4vw, 3.5rem)",
        gap: "clamp(1rem, 2vw, 1.5rem)",
      },
      borderRadius: {
        sm: "12px",
      },
      boxShadow: {
        elevated: "0 24px 60px -15px rgba(0, 0, 0, 0.75)",
      },
      transitionTimingFunction: {
        system: "cubic-bezier(0.25, 0.1, 0.25, 1)",
      },
      transitionDuration: {
        fast: "180ms",
        base: "320ms",
        slow: "650ms",
      },
    },
  },
  plugins: [
    plugin(function ({ addBase, theme }) {
      const f = theme("fontFamily", {});
      const fmt = (v) => (Array.isArray(v) ? v.join(", ") : v || "");
      addBase({
        ":root": {
          "--font-display": fmt(f.display),
          "--font-body": fmt(f.body),
          "--font-mono": fmt(f.mono),
        },
      });
    }),
  ],
};