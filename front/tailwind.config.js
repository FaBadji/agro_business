/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#187A08',
          light: '#E8F5EE',
          dark: '#136B06',
        },
        'primary-dark': '#136B06',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
