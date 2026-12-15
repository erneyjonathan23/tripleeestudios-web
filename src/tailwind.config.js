// Configuracion de Tailwind de la web (la usa dev/compilar.html). Colores como variables, al estilo shadcn/ui:
// los tonos viven en src/site.tw.css y aqui solo se nombran.
window.TP_TAILWIND_CONFIG = {
  darkMode: ["class"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1120px" } },
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', "Nunito", "system-ui", "sans-serif"],
        sans: ["Nunito", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        bocado: ["Gabarito", '"Baloo 2"', "system-ui", "sans-serif"],  // la letra de la app Bocado (solo su nombre)
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        night: { DEFAULT: "hsl(var(--night))", 2: "hsl(var(--night-2))", foreground: "hsl(var(--night-foreground))" },
        neon: { pink: "hsl(var(--neon-pink))", cyan: "hsl(var(--neon-cyan))", gold: "hsl(var(--neon-gold))" },
        bocado: { DEFAULT: "hsl(var(--bocado))", hondo: "hsl(var(--bocado-hondo))", miga: "hsl(var(--bocado-miga))", masa: "hsl(var(--bocado-masa))" },
      },
      borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 4px)", sm: "calc(var(--radius) - 8px)", xl: "calc(var(--radius) + 4px)", "2xl": "calc(var(--radius) + 10px)" },
      boxShadow: {
        soft: "0 10px 30px -12px hsl(var(--shadow) / 0.18)",
        lift: "0 22px 45px -18px hsl(var(--shadow) / 0.28)",
        press: "0 4px 0 0 hsl(var(--shadow) / 0.18)",
        neon: "0 0 0 1px hsl(var(--neon-pink) / .35), 0 18px 50px -18px hsl(var(--neon-pink) / .55)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "none" } },
        float: { "0%,100%": { transform: "translateY(0) rotate(-2deg)" }, "50%": { transform: "translateY(-10px) rotate(2deg)" } },
        flicker: { "0%,19%,21%,23%,55%,57%,100%": { opacity: "1" }, "20%,22%,56%": { opacity: ".72" } },
        shine: { from: { backgroundPosition: "0% 50%" }, to: { backgroundPosition: "200% 50%" } },
        pop: { "0%": { transform: "scale(.96)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
      },
      animation: {
        "fade-up": "fade-up .7s cubic-bezier(.2,.7,.2,1) both",
        float: "float 6s ease-in-out infinite",
        flicker: "flicker 4.5s linear infinite",
        shine: "shine 6s linear infinite",
        pop: "pop .22s cubic-bezier(.2,.8,.2,1) both",
      },
    },
  },
};
