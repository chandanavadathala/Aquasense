/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'water-blue': '#00b4d8',
        'algae-green': '#52b788',
        'military-dark': '#0a0e27',
        'alert-red': '#ff006e',
        'radar-orange': '#ff9500',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #00b4d8, 0 0 10px #00b4d8' },
          '100%': { boxShadow: '0 0 10px #00b4d8, 0 0 20px #00b4d8, 0 0 30px #00b4d8' },
        }
      }
    },
  },
  plugins: [],
}
