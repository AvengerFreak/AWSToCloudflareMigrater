/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cloudflare: {
          orange: '#F38020',
          hover: '#FAAD3F',
          dark: '#141414',
          gray: '#1E1E1E',
          card: '#18181B',
          accent: '#F6821F',
          amber: '#F59E0B',
        }
      }
    },
  },
  plugins: [],
}
