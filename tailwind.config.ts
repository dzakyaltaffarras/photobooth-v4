import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvasBg: "#F7F6F2",
        cardSurface: "#FFFFFF",
        inkPrimary: "#18181B",
        inkMuted: "#71717A",
        accentMint: "#D9F2E6",
        accentCoral: "#F97316",
      },
    },
  },
  plugins: [],
};

export default config;
