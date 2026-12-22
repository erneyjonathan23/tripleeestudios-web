// Configuracion de Tailwind de la web (la usa dev/compilar.html). Colores como variables, al estilo shadcn/ui:
// los tonos viven en src/site.tw.css y aqui solo se nombran.
window.TP_TAILWIND_CONFIG = {
  darkMode: ["class"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1120px" } },
    extend: {
      fontFamily: {
        display: ["var(--letra-titulos)", "Figtree", "system-ui", "sans-serif"],  // Shrikhand; en Bocado, Gabarito (la letra de la app)
        sans: ["Figtree", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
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
        cielo: "hsl(var(--cielo))",
        crema: "hsl(var(--crema))",
        neon: { pink: "hsl(var(--neon-pink))", cyan: "hsl(var(--neon-cyan))", gold: "hsl(var(--neon-gold))" },
        bocado: { DEFAULT: "hsl(var(--bocado))", hondo: "hsl(var(--bocado-hondo))", miga: "hsl(var(--bocado-miga))", masa: "hsl(var(--bocado-masa))" },
      },
      borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 4px)", sm: "calc(var(--radius) - 8px)", xl: "calc(var(--radius) + 4px)", "2xl": "calc(var(--radius) + 10px)" },
      boxShadow: {
        lift: "0 22px 45px -18px hsl(var(--shadow) / 0.45)",
      },
      keyframes: {
        pop: { "0%": { transform: "scale(.96)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
      },
      animation: {
        pop: "pop .22s cubic-bezier(.2,.8,.2,1) both",
      },
    },
  },
};
