module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2e3192',       // Deep Royal Indigo (Heritage/Trust)
        'primary-dark': '#1a1c5b',
        secondary: '#ff9933',     // Indian Saffron (Energy/Growth)
        accent: '#facc15',        // Marigold Yellow (Prosperity/Creativity)
        danger: '#ef4444',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"Roboto"', '"Oxygen"', '"Ubuntu"', '"Cantarell"', '"Fira Sans"', '"Droid Sans"', '"Helvetica Neue"', 'sans-serif'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
