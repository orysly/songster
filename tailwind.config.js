/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Theme-aware tokens live in src/styles.css. `night` and `sun` are the same in both themes.
      colors: {
        ground: token("ground"),
        panel: token("panel"),
        line: token("line"),
        ink: token("ink"),
        quiet: token("quiet"),
        good: token("good"),
        bad: token("bad"),
        night: "#141414",
        sun: "#ffc933",
        tomato: "#ff5436"
      },
      fontFamily: {
        display: ['"Gabarito Variable"', "ui-rounded", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
