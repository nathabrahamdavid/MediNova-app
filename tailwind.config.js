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
          DEFAULT: '#1E90FF',
          hover: '#1873CC',
        },
        secondary: '#E91E63',
        'blue-theme': {
          50: '#EBF8FF',
          100: '#BEE3F8',
          500: '#1E90FF',
          600: '#1873CC',
        },
        'pink-theme': {
          50: '#FCE7F3',
          100: '#F9A8D4',
          500: '#E91E63',
          600: '#BE185D',
        },
      },
      spacing: {
        'section': '2rem',
      },
      borderRadius: {
        'container': '0.75rem',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
      },
      fontFamily: {
        sans: [
          'Inter Variable',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Noto Sans',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
  safelist: [
    'border-blue-500',
    'bg-blue-50',
    'text-blue-700',
    'border-pink-500',
    'bg-pink-50',
    'text-pink-700',
    'from-blue-600',
    'to-indigo-600',
    'from-pink-600',
    'to-rose-600',
    'blue-500',
    'pink-500',
    'blue-50',
    'pink-50',
  ],
}
