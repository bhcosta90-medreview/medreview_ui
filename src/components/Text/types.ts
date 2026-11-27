import type { TextVariant } from '../../tokens/typography'

export type { TextVariant }

export interface TextProps {
  /**
   * Estilo da escala tipográfica do Figma. Padrão: `body-2` (Exo 2 16, o texto
   * dos campos).
   */
  variant?: TextVariant
  /**
   * Tag renderizada. Sem ela, cada estilo usa a sua: Display → `h1`; Title
   * 1/2/3 → `h2`/`h3`/`h4`; os demais → `p`. Troque para manter a hierarquia
   * de títulos da página sem mudar o visual (ex.: `as="span"`).
   */
  as?: string
}
