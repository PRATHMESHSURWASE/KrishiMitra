/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#EEF7F0',
          100: '#D6ECD9',
          200: '#AED9B5',
          500: '#2E7D32',
          600: '#236627',
          700: '#1B5E20',
          800: '#144718',
          900: '#0D3110',
        },
        leaf: {
          100: '#E8F5E9',
          500: '#43A047',
          600: '#2E7D32',
        },
        cream: {
          50: '#FDFCF9',
          100: '#FAF8F2',
          200: '#F3EFE4',
        },
        harvest: {
          100: '#FEF3C7',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        charcoal: '#1F2937',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px -2px rgba(20, 71, 24, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
};
