import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#10231f",
        harbor: "#0b4739",
        reef: "#166c58",
        flame: "#f15a1a",
        sun: "#f7b733",
        mist: "#f5f7f4",
        line: "#dfe7df",
      },
      boxShadow: {
        soft: "0 18px 60px rgba(18, 37, 32, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
