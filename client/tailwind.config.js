/** @type {import('tailwindcss').Config} */
const bakeryScale = {
  50: '#fff8f4',
  100: '#fce8d8',
  200: '#f5d0b5',
  300: '#e7ae85',
  400: '#d2834c',
  500: '#b85b20',
  600: '#8f3908',
  700: '#71300c',
  800: '#54200b',
  900: '#351507',
};

const warmNeutralScale = {
  50: '#fffaf7',
  100: '#fff4ee',
  200: '#eadfd8',
  300: '#d8c8bd',
  400: '#a38f83',
  500: '#7a655a',
  600: '#604d42',
  700: '#48352b',
  800: '#35231a',
  900: '#26150d',
};

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bakery: {
          ...bakeryScale,
          espresso: '#351507',
          chocolate: '#54200b',
          cocoa: '#8f3908',
          burgundy: '#55150f',
          cream: '#fff8f4',
          peach: '#fce8d8',
          border: '#ead4c9',
        },
        primary: bakeryScale,
        slate: warmNeutralScale,
        gray: warmNeutralScale,
        blue: bakeryScale,
        indigo: bakeryScale,
        violet: bakeryScale,
        purple: bakeryScale,
        sky: bakeryScale,
        cyan: bakeryScale,
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
