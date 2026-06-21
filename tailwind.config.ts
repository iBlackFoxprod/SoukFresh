import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-cairo)", "sans-serif"],
        cairo: ["var(--font-cairo)", "sans-serif"],
      },
      colors: {
        moroccan: {
          green: {
            50: "#f0fdf4",
            100: "#dcfce7",
            500: "#10b981", // emerald-500 equivalent
            600: "#059669",
            700: "#047857",
            800: "#065f46",
          },
          orange: {
            500: "#f97316",
            600: "#ea580c",
          },
          gold: {
            500: "#f59e0b",
          }
        }
      }
    },
  },
  plugins: [],
};
export default config;
