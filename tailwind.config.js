/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  // ServiceCard builds its colors from data (`bg-${color}-500`), so the
  // classes never appear literally in the source.
  safelist: [
    { pattern: /^(bg|text|ring)-(blue|cyan|green|emerald|orange|purple|red|yellow|amber|gray)-(300|400|500|600)$/, variants: ['hover'] },
    { pattern: /^bg-(blue|cyan|green|emerald|orange|purple|red|yellow|amber|gray)-(400|500)\/(10|15)$/ },
    { pattern: /^ring-(blue|cyan|green|emerald|orange|purple|red|yellow|amber|gray)-400\/30$/ }
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}