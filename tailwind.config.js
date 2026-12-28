/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070b16',
          900: '#090e1c',
          800: '#0f1830',
          700: '#182547',
          600: '#253766',
        },
        champagne: {
          50: '#faf5ec',
          100: '#f3e4cb',
          200: '#e8d5b7',
          300: '#cfa96e',
          400: '#a88246',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Palast"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
