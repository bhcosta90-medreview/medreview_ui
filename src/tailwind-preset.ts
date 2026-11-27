import type { Config, PluginAPI } from 'tailwindcss/types/config'
import { fontFamilies, typography } from './tokens/typography'

/**
 * Preset Tailwind do design system. Mapeia as cores semânticas para as
 * variáveis CSS dos temas (`themes.css`) e gera as classes da escala
 * tipográfica (`text-ds-display-1`…, `src/tokens/typography.ts`).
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
        exo2: [...fontFamilies.exo2],
        orbitron: [...fontFamilies.orbitron],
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
    // Escala tipográfica: text-ds-<variant> com fonte, tamanho, altura de linha
    // e peso juntos (o theme.fontSize não leva a família). Sem cor: herda.
    // Só entra no CSS se a classe aparecer no content, como qualquer utility.
    ({ addUtilities }: PluginAPI) => {
      addUtilities(Object.fromEntries(
        Object.entries(typography).map(([variant, style]) => [
          `.text-ds-${variant}`,
          { ...style },
        ]),
      ))
    },
  ],
} satisfies Config

export default preset
