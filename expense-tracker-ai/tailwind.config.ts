import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f4f6f5",
        surface: "#ffffff",
        ink: "#15211d",
        muted: "#5b6964",
        line: "#dfe5e2",
        control: "#87958f",
        accent: { DEFAULT: "#0f6b57", strong: "#0a5141", soft: "#e2f0ec", tint: "#a5cdc1" },
        danger: { DEFAULT: "#b3302c", strong: "#8f2320", soft: "#fcecea" },
        caution: "#8a5200",
      },
      fontFamily: {
        sans: ["'Hanken Grotesk Variable'", "system-ui", "-apple-system", "'Segoe UI'", "sans-serif"],
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { rise: "rise 180ms ease-out" },
    },
  },
  plugins: [],
};

export default config;
