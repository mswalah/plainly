import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F6F5F1",
        ink: "#1C1F23",
        inkSoft: "#4A4F57",
        honey: "#E8A33D",
        honeyDark: "#C9851F",
        teal: "#2F6F62",
        coral: "#D96C4F",
        line: "#DEDAD0",
        contrastBg: "#0B0D0F",
        contrastInk: "#F8F7F3",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        dyslexic: ["var(--font-dyslexic)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(28, 31, 35, 0.06), 0 8px 24px rgba(28, 31, 35, 0.06)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.5s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
