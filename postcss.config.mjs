// Tailwind CSS runs as a PostCSS plugin: it reads globals.css, finds the
// class names used in the code and writes the matching CSS.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
