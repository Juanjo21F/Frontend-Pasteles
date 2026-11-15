import type { Config } from "tailwindcss";

// Tokens de la identidad visual aprobada (ver "Plan del frontend · Pastelería").
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cacao: { DEFAULT: "#2E1F27", 700: "#46323C", 500: "#7A6470", 300: "#B8A9B1" },
        merengue: "#FCF7F9",
        azucar: { DEFAULT: "#F3E6EC", 600: "#E6D2DC" },
        frambuesa: { DEFAULT: "#B8235A", 700: "#951B49", 50: "#FBEAF1" },
        pistacho: { DEFAULT: "#6E9B4E", 50: "#EDF4E7" },
        caramelo: { DEFAULT: "#C9862B", 50: "#FAF0E1", 700: "#8F5A12" },
        error: { DEFAULT: "#B42318", 50: "#FDECEA" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ["\"Figtree Variable\"", "Figtree", "system-ui", "sans-serif"],
        ticket: ['"Courier Prime"', "ui-monospace", "monospace"],
      },
      borderRadius: { pill: "999px" },
      keyframes: {
        aparecer: { from: { opacity: "0" }, to: { opacity: "1" } },
        entrar: { from: { opacity: "0", transform: "translate(var(--tw-translate-x), calc(var(--tw-translate-y) + 6px))" }, to: { opacity: "1" } },
        imprimir: { from: { opacity: "0", transform: "translateY(-6px)", clipPath: "inset(0 0 100% 0)" }, to: { opacity: "1", transform: "none", clipPath: "inset(0 0 0 0)" } },
      },
    },
  },
  plugins: [],
} satisfies Config;
