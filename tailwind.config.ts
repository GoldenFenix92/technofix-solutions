import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "var(--bg-primary)",
          secondary: "var(--bg-secondary)",
          elevated: "var(--bg-elevated)",
        },
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
        },
        accent: {
          mint: "var(--accent-mint)",
          "mint-glow": "var(--accent-mint-glow)",
          cyan: "var(--accent-cyan)",
          magenta: "var(--accent-magenta)",
        },
        border: {
          subtle: "var(--border-subtle)",
          neon: "var(--border-neon)",
        },
        success: "var(--success)",
        error: "var(--error)",
      },
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        "neon-mint": "0 0 10px var(--accent-mint-glow), 0 0 30px var(--accent-mint-glow)",
        "neon-magenta": "0 0 10px #d946ef, 0 0 30px #d946ef",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 5px var(--accent-mint-glow)" },
          "50%": { boxShadow: "0 0 20px var(--accent-mint-glow), 0 0 40px var(--accent-mint-glow)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;