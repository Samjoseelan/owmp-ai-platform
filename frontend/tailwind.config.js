/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'bright-sky': {
          50: '#E0E6FF',
          100: '#4A4DF7',
          200: '#A9DAEF',
          300: '#7E8EE7',
          400: '#53B5DF',
          500: '#28A3D7',
          600: '#2A82BC',
          700: '#186281',
          800: '#164156',
          900: '#08212B',
          950: '#06171E',
        },
        primary: '#28A3D7', // bright-sky-500
        'primary-container': '#28A3D7',
        'on-surface': '#08212B', // bright-sky-900
        surface: '#E0E6FF', // bright-sky-50
        'surface-container': '#A9DAEF', // bright-sky-200
        background: '#E0E6FF', // bright-sky-50
        secondary: '#186281', // bright-sky-700
        outline: '#7E8EE7', // bright-sky-300
        'surface-container-low': '#FFFFFF',
        'surface-container-lowest': '#FFFFFF',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      fontFamily: {
        headline: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
