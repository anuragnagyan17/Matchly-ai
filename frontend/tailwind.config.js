/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F6F7FB",
        surface: "#FFFFFF",
        border: "#E4E7F2",
        ink: "#14152B",
        muted: "#5B5F79",
        brand: {
          DEFAULT: "#3F2DD9",
          light: "#7B5CFF",
          dark: "#2A1EA3",
        },
        matched: "#1A8F6B",
        missing: "#E2672A",
        "dash-blue": "#2563EB",
        "dash-purple": "#7C3AED",
        "dash-card": "#F1F5FD",
        "dash-active": "#EFF6FF",
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
