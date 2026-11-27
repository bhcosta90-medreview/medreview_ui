import type { Config, PluginAPI } from 'tailwindcss/types/config'

/**
 * Preset Tailwind do design system. Mapeia as cores semânticas para as
 * variáveis CSS dos temas (`themes.css`).
 *
 * Uso no consumidor:
 *   presets: [require('@bhcosta90-medreview/membros-ui-web/tailwind-preset').default],
 *   content: [..., './node_modules/@bhcosta90-medreview/membros-ui-web/dist/**\/*.{js,cjs}'],
 */
const preset = {
  content: [],
  theme: {
    extend: {
      // Namespace `ds` (bg-ds-primary, text-ds-on-primary…): o daisyUI do
      // consumidor já define `primary`/`secondary`, e sobrescrevê-los mudaria
      // as cores das classes que o app já usa.
      colors: {
        ds: {
          // Cores gerais. As cores do botão são tokens `--btn-*` usados
          // direto no componente (bg-[var(--btn-…)]), não entram aqui.
          background: 'var(--color-background)',
          text: 'var(--color-text)',
          primary: 'var(--color-primary)',
        },
      },
      // bg-ds-brand-gradient: gradiente da marca por vertical/modo.
      backgroundImage: {
        'ds-brand-gradient': 'var(--color-brand-gradient)',
      },
      fontFamily: {
        exo2: ['"Exo 2"', 'sans-serif'],
      },
    },
  },
  plugins: [
    // `interactive:` = elemento que pode ser acionado. Diferente de `enabled:`,
    // vale também para <a> (que não tem :enabled) e respeita aria-disabled,
    // usado nos links desabilitados. Ex.: interactive:hover:bg-…
    ({ addVariant }: PluginAPI) => {
      addVariant('interactive', '&:not(:disabled):not([aria-disabled="true"])')
    },
  ],
} satisfies Config

export default preset
