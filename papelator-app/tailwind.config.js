/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        azul: '#003087',
        azulh: '#001f5e',
        amarillo: '#ffd060',
        celeste: '#dce8ff',
        'row-borde': '#c0d0e8',
        'lbl-bg': '#eef3fb',
        bg: '#e8eef8',
        ink: '#111',
        muted: '#555',
      },
    },
  },
  plugins: [],
}
