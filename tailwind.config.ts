import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold:         "#f2d00d",
        "gold-dim":   "#c9a800",
        "bg":         "#0e0c07",
        "bg-card":    "#161410",
        "bg-mid":     "#1a1811",
        "border-gold":"rgba(242,208,13,0.18)",
        "text-muted": "#7a7460",
        "text-soft":  "#b8ae8a",
      },
      fontFamily: {
        display: ["Cinzel", "serif"],
        body:    ["Manrope", "sans-serif"],
      },
      boxShadow: {
        "gold-sm": "0 0 12px rgba(242,208,13,0.25)",
        "gold-md": "0 0 30px rgba(242,208,13,0.3)",
        "gold-lg": "0 0 60px rgba(242,208,13,0.2)",
        card:      "0 4px 32px rgba(0,0,0,0.5)",
      },
      keyframes: {
        shimmer: { to: { backgroundPosition: "200% center" } },
        float:   { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        pulseSlow: { "0%,100%": { opacity: "0.5" }, "50%": { opacity: "0.9" } },
      },
      animation: {
        shimmer:     "shimmer 4s linear infinite",
        float:       "float 6s ease-in-out infinite",
        pulseSlow:   "pulseSlow 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
