/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c1b19',
        ink2: '#2a2926',
        paper: '#f3f1ed',
        paper2: '#e9e6e0',
        orange: '#ff4f00',
        deep: '#2a1410',
        ember: '#a8300e',
        amber: '#ffb35c',
        glow: '#ffe6c7',
        stone: '#77746f',
        line: '#dcd8d1'
      },
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
