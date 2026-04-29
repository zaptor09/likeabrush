import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF6B35",
          light: "#FF8C5E",
          dark: "#E5501A",
        },
        secondary: {
          DEFAULT: "#4ECDC4",
          light: "#72D9D2",
          dark: "#35B5AC",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        spin_wheel: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(var(--spin-deg, 720deg))" },
        },
        pop: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "70%": { transform: "scale(1.1)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        spin_wheel: "spin_wheel 4s cubic-bezier(0.17, 0.67, 0.12, 0.99) forwards",
        pop: "pop 0.4s ease forwards",
      },
    },
  },
  plugins: [],
} satisfies Config;
