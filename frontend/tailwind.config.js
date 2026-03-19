/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'indiamart-blue': '#2E3192',
        'indiamart-orange': '#F26522',
        'indiamart-green': '#00A651',
      }
    },
  },
  plugins: [],
}
