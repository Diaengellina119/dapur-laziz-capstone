/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
      },
      colors: {
        brand: {
          red: '#830908',
          redHover: '#AB1D1C',
          dark: '#2A1D1F',
          accent: '#DB781D',
          light: '#F5F5F5',
          gray: '#898989',
          border: '#C4C4C4',
          borderLight: '#EBEBEB',
        }
      }
    },
  },
  plugins: [
    require("daisyui")
  ],
  daisyui: {
    themes: ["light"],
  }
}
