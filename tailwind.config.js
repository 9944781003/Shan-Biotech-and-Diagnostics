/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./assets/js/*.js"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef8fb",
          100: "#d4edf4",
          200: "#aee0ec",
          300: "#79cbdd",
          400: "#43aec7",
          500: "#2590ab",
          600: "#1b7391",
          700: "#195d76",
          800: "#1b4d61",
          900: "#1a4051",
          950: "#0c2937"
        },
        accent: {
          400: "#34d399",
          500: "#10b981",
          600: "#059669"
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 24px 60px -24px rgba(15, 23, 42, 0.18)"
      },
      maxWidth: {
        "8xl": "88rem"
      }
    }
  },
  plugins: []
};
