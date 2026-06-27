/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef0ff',
          100: '#e0e3ff',
          200: '#c7ccff',
          300: '#a5aaff',
          400: '#8080ff',
          500: '#5865f2',
          600: '#4752e0',
          700: '#3941ca',
          800: '#3038a3',
          900: '#2c3382',
        },
        dark: {
          50: '#f1f1f2',
          100: '#e2e3e5',
          200: '#c5c7cb',
          300: '#a8abb1',
          400: '#8b8f97',
          500: '#6e737d',
          600: '#585c64',
          700: '#42454b',
          750: '#36393f',
          800: '#2f3136',
          850: '#292b2f',
          900: '#202225',
          950: '#18191c',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
        'pulse-dot': 'pulseDot 1.5s ease-in-out infinite',
        'typing': 'typing 1.2s steps(3) infinite',
        'bounce-dot': 'bounceDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideRight: { from: { opacity: 0, transform: 'translateX(-10px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        pulseDot: { '0%, 100%': { opacity: 0.4 }, '50%': { opacity: 1 } },
        bounceDot: {
          '0%, 80%, 100%': { transform: 'scale(0)', opacity: 0 },
          '40%': { transform: 'scale(1)', opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
