/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        earth: {
          50: '#faf5f0',
          100: '#f4e8d8',
          200: '#e8d0b0',
          300: '#d9b080',
          400: '#c88f5a',
          500: '#b8764a',
          600: '#9d5f3e',
          700: '#7f4c35',
          800: '#683f2f',
          900: '#56362a',
        },
      },
    },
  },
  plugins: [],
}




