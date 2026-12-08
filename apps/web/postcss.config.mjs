// PostCSS runs over every CSS file at build time.
// The Tailwind plugin turns the class names you use (like "px-6") into real CSS.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
