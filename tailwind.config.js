/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        mint: {
          bg: '#ECF2EA',
          soft: '#F4F8F2',
          card: '#FFFFFF',
          pill: '#E1EBD9',
        },
        lime: {
          accent: '#8CE652',
          deep: '#6BC933',
          dark: '#38761D',
        },
        ink: {
          primary: '#151B15',
          muted: '#6F7B6F',
        },
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(21, 27, 21, 0.08)',
        pill: '0 4px 14px -4px rgba(107, 201, 51, 0.45)',
      },
    },
  },
  plugins: [],
};
