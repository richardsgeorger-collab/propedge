import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces — near-black base, layered terminal panels
        base: "#0f0f0f",
        surface: "#1a1a1a",
        "surface-2": "#202020",
        line: "#272727",
        "line-strong": "#333333",
        // Text
        ink: "#fafafa",
        muted: "#8c8c8c",
        faint: "#5c5c5c",
        // Accent — basketball orange, used sparingly
        orange: "#f97316",
        "orange-dim": "#9a4a16",
        // Verdict colors
        over: "#22c55e",
        "over-dim": "#143d24",
        under: "#ef4444",
        "under-dim": "#3d1717",
        push: "#9ca3af",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        label: "0.14em",
      },
      keyframes: {
        "ticker-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.25" },
        },
      },
      animation: {
        "ticker-blink": "ticker-blink 1.4s steps(2, jump-none) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
