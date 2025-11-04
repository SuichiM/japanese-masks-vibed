/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        japanese: {
          red: "#d32f2f",
          darkRed: "#b71c1c",
          lightRed: "#e57373",
          black: "#0d0d0d",
          gray: "#1a1a1a",
          lightGray: "#424242",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
