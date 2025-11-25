/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        Outfit: ['Outfit', 'sans-serif'],
        Sarabun: ['Sarabun', 'sans-serif']
      },
      slider: {
        "0%": { transform: "translateX(0)" },
        "100%": { transform: "translateX(-50%)" },
      }
    },
    animation: {
      sliderFast: "slider 40s linear infinite",
      sliderSlow: "slider 60s linear infinite",
    },
  },
  plugins: [],
};