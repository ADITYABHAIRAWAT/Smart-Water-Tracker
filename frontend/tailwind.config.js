/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B1C26",
        surface: "#102633",
        surface2: "#152F3E",
        teal: "#1FB8A6",
        tealSoft: "#173A3B",
        amber: "#E8A94C",
        coral: "#E0715B",
        offwhite: "#E7F1EE",
        muted: "#7C97A0"
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"]
      },
      boxShadow: {
        ring: "0 0 0 1px rgba(31,184,166,0.15)"
      }
    }
  },
  plugins: []
};
