import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FAF7F2",
        sand: "#F3ECE1",
        "sand-deep": "#E7DDD0",
        terracotta: {
          DEFAULT: "#C86D51",
          dark: "#B35B40",
          light: "#DF8E74",
        },
        amber: {
          horizon: "#E5A952",
          soft: "#F6DDA8",
        },
        slate: {
          horizon: "#1E293B",
          muted: "#57606F",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      animation: {
        "float-slow": "floatSlow 8s ease-in-out infinite",
        "wave-drift": "waveDrift 14s ease-in-out infinite",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        waveDrift: {
          "0%, 100%": { transform: "translateX(0px)" },
          "50%": { transform: "translateX(-18px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
