import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f3fbfb",
          100: "#d8f4f4",
          200: "#b7eaea",
          300: "#86dcdc",
          400: "#48c3c8",
          500: "#2aa9ae",
          600: "#1e858c",
          700: "#1d6a71",
          800: "#1c565d",
          900: "#16464d",
          950: "#0a2c33"
        }
      }
    }
  },
  plugins: []
};

export default config;
