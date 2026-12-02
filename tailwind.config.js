/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        deep: {
          950: "#0a1836",
          900: "#10254f",
          800: "#17356e",
          700: "#1d4187",
          100: "#dbe6f7",
        },
        gold: {
          700: "#a16207",
          600: "#b45309",
          500: "#d97706",
          300: "#fcd34d",
          200: "#fde68a",
          100: "#fef3c7",
          50: "#fffbeb",
        },
        ink: {
          900: "#111827",
          700: "#374151",
          500: "#6b7280",
          300: "#d1d5db",
          100: "#f1f3f6",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Pretendard",
          "Noto Sans KR",
          "Malgun Gothic",
          "맑은 고딕",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
