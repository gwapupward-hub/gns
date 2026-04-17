import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        black: "#050607",
        green: {
          gwap: "#b4ff39",
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "grid-texture":
          "linear-gradient(rgba(180,255,57,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(180,255,57,0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "40px 40px",
      },
    },
  },
  plugins: [],
};

export default config;
