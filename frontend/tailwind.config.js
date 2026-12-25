/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF6F0',
        sand: '#EFE6D8',
        sandDark: '#DFD2BE',
        terracotta: '#B85032',
        terracottaDark: '#963D23',
        indigoDeep: '#1E2F4D',
        turmeric: '#D49A2A',
        ink: '#221E1B',
        inkMuted: '#5D534B',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(34, 30, 27, 0.08)',
        lift: '0 18px 42px -12px rgba(34, 30, 27, 0.15)',
      },
    },
  },
  plugins: [],
};
