/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        automotive: {
          primary: '#1e40af',
          secondary: '#64748b',
          accent: '#f59e0b',
          danger: '#dc2626',
          success: '#16a34a',
        },
        slate: {
          950: '#0f172a',
        },
      },
    },
  },
  plugins: [],
}
