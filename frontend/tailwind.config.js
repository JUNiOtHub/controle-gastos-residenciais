/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17211b',
        canvas: '#f5f7f4',
        brand: {
          50: '#eef9f3',
          100: '#d9f1e2',
          500: '#2f855a',
          600: '#267049',
          700: '#205a3d',
        },
      },
      boxShadow: {
        card: '0 18px 45px -28px rgba(23, 33, 27, 0.35)',
      },
    },
  },
  plugins: [],
}

