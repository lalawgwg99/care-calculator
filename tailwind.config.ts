import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        subsidy: "#177A4E",
        outOfPocket: "#C4493B",
        /* 少框語意色（CSS 變數，深淺模式自動切換） */
        ink: "var(--ink)",
        ink2: "var(--ink-2)",
        ink3: "var(--ink-3)",
        hairline: "var(--hairline)",
        brand: "var(--brand-primary)",
        brandstrong: "var(--brand-primary-strong)",
        surface: "var(--surface-tint)",
        blockwarm: "var(--block-warm)",
        blockcool: "var(--block-cool)",
        blockgreen: "var(--block-green)",
        blockamber: "var(--block-amber)",
        field: "var(--field-bg)",
        fieldborder: "var(--field-border)",
        headerbg: "var(--header-bg)",
        apple: {
          blue: "#1D6FB8",
          green: "#177A4E",
          indigo: "#5561C8",
          orange: "#B05A10", // 原 #D97722 小字對比 3.0 不合格
          pink: "#D95173",
          purple: "#8F53C7",
          red: "#C4493B",
          teal: "#3FA9C8",
          yellow: "#8F6D0B",
          gray: {
            50: "#FAF8F4", // Warm grouped background
            100: "#F3EFE8",
            200: "#E6DFD3",
            300: "#D3C7B5",
            400: "#756A5C", // 2026-12-23 稽核：原 #B8A995 對比 2.3 不合格
            500: "#71685D", // Better contrast for muted text
            600: "#4E463E",
            700: "#39332D",
            800: "#26211D",
            900: "#141210",
          }
        }
      },
      fontFamily: {
        sans: [
          '"Noto Sans TC"',
          "system-ui",
          "sans-serif"
        ],
        display: [
          '"Noto Serif TC"',
          '"Noto Sans TC"',
          "system-ui",
          "sans-serif"
        ],
      },
      boxShadow: {
        'apple': '0 4px 24px rgba(0,0,0,0.04)',
        'apple-hover': '0 8px 32px rgba(0,0,0,0.08)',
        'apple-warm': '0 8px 28px rgba(126, 90, 52, 0.12)',
      }
    },
  },
  plugins: [],
};

export default config;
