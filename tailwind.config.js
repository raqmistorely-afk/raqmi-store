/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        ibm: ['"IBM Plex Sans Arabic"', 'sans-serif'],
      },
      colors: {
        ivory: '#FBF9F5',
        ink: '#0B3B2B',
        slate: '#334155',
        brand: {
          DEFAULT: '#0B3B2B',
          light: '#14563F',
          deep: '#06291E',
        },
        gold: {
          DEFAULT: '#D4AF37',
          light: '#E7CB72',
          deep: '#A88319',
        },
        lavender: '#C7B8EA',
        pearlblue: '#BFD7EA',
        champagne: '#F0E2C8',
      },
    },
  },
  plugins: [],
};
