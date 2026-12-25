/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17324d',
        muted: '#64748b',
        line: '#e4ebf3',
        canvas: '#f5f8fc',
        brand: {
          50: '#edf5ff',
          100: '#dceaff',
          200: '#c4dbf9',
          500: '#3976c7',
          600: '#2c64b1',
          700: '#234f8e',
        },
      },
      boxShadow: {
        card: '0 2px 12px rgba(25, 54, 85, 0.045)',
      },
    },
  },
  plugins: [],
}
