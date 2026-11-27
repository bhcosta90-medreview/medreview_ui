/**
 * Escala tipográfica do Figma (página "📖 Tipografia"): Exo 2 em Display,
 * Title e Body, e Orbitron como tipografia secundária.
 *
 * Altura de linha: Body, Helper, Subtitle e Secondary seguem os estilos do
 * Figma. Display e Title usam o valor em rem que o Figma mostra ao lado de cada
 * exemplo (48/38/34/30/28/24 px): o estilo deles diz 100%, que deixaria títulos
 * de várias linhas colados. Decisão nossa, a confirmar com o design.
 *
 * Tamanhos em rem (base 16) para respeitar a fonte configurada no navegador.
 * O preset gera uma classe `text-ds-<variant>` por estilo, e o MText usa as
 * mesmas classes.
 */

export const textVariants = [
  'display-1',
  'display-2',
  'display-3',
  'title-1',
  'title-2',
  'title-3',
  'body-1',
  'body-2',
  'body-3',
  'helper',
  'subtitle',
  'secondary-1',
  'secondary-2',
  'secondary-3',
] as const

export type TextVariant = typeof textVariants[number]

export interface TypographyStyle {
  fontFamily: string
  fontSize: string
  lineHeight: string
  fontWeight: string
}

export const fontFamilies = {
  exo2: ['"Exo 2"', 'sans-serif'],
  orbitron: ['Orbitron', 'sans-serif'],
} as const

const exo2 = fontFamilies.exo2.join(', ')
const orbitron = fontFamilies.orbitron.join(', ')

export const typography: Record<TextVariant, TypographyStyle> = {
  // Display (Exo 2 Bold). "Web/Display/H1" = 40; 32 e 28 sem estilo nomeado.
  'display-1': {
    fontFamily: exo2,
    fontSize: '2.5rem',
    lineHeight: '3rem',
    fontWeight: '700',
  },
  'display-2': {
    fontFamily: exo2,
    fontSize: '2rem',
    lineHeight: '2.375rem',
    fontWeight: '700',
  },
  'display-3': {
    fontFamily: exo2,
    fontSize: '1.75rem',
    lineHeight: '2.125rem',
    fontWeight: '700',
  },
  // Title: 24 Bold (sem estilo nomeado); "Title 2" 20 e "Title 3" 18 SemiBold.
  'title-1': {
    fontFamily: exo2,
    fontSize: '1.5rem',
    lineHeight: '1.875rem',
    fontWeight: '700',
  },
  'title-2': {
    fontFamily: exo2,
    fontSize: '1.25rem',
    lineHeight: '1.75rem',
    fontWeight: '600',
  },
  'title-3': {
    fontFamily: exo2,
    fontSize: '1.125rem',
    lineHeight: '1.5rem',
    fontWeight: '600',
  },
  // Body: "Body 1/2/3", "Helper" e "Subtitle" (Medium). Body 2 = 25,888 px em 16.
  'body-1': {
    fontFamily: exo2,
    fontSize: '1.125rem',
    lineHeight: '1.25',
    fontWeight: '400',
  },
  'body-2': {
    fontFamily: exo2,
    fontSize: '1rem',
    lineHeight: '1.618',
    fontWeight: '400',
  },
  'body-3': {
    fontFamily: exo2,
    fontSize: '0.875rem',
    lineHeight: '1.25',
    fontWeight: '400',
  },
  'helper': {
    fontFamily: exo2,
    fontSize: '0.75rem',
    lineHeight: '1.5',
    fontWeight: '400',
  },
  'subtitle': {
    fontFamily: exo2,
    fontSize: '0.625rem',
    lineHeight: '1.5',
    fontWeight: '500',
  },
  // Tipografia secundária (Orbitron): 32 Bold, 24 e 18 SemiBold.
  'secondary-1': {
    fontFamily: orbitron,
    fontSize: '2rem',
    lineHeight: 'normal',
    fontWeight: '700',
  },
  'secondary-2': {
    fontFamily: orbitron,
    fontSize: '1.5rem',
    lineHeight: 'normal',
    fontWeight: '600',
  },
  'secondary-3': {
    fontFamily: orbitron,
    fontSize: '1.125rem',
    lineHeight: '1.6875rem',
    fontWeight: '600',
  },
}

/** Tag HTML padrão de cada estilo (o MText troca com `as`). */
export const textTags: Record<TextVariant, string> = {
  'display-1': 'h1',
  'display-2': 'h1',
  'display-3': 'h1',
  'title-1': 'h2',
  'title-2': 'h3',
  'title-3': 'h4',
  'body-1': 'p',
  'body-2': 'p',
  'body-3': 'p',
  'helper': 'p',
  'subtitle': 'p',
  'secondary-1': 'p',
  'secondary-2': 'p',
  'secondary-3': 'p',
}
