import type { Component } from 'vue'

/**
 * Estilo do botão (Figma: Kind). primary = preenchido, secondary = contorno, tertiary = só texto.
 * gradient = preenchido com o gradiente da marca (fora do Figma, vem do login do membros); ignora `color`.
 */
export type ButtonKind = 'primary' | 'secondary' | 'tertiary' | 'gradient'
/** Cor do botão (Figma: Color). primary = marca, vibrant = destaque, tertiary = neutro. */
export type ButtonColor = 'primary' | 'vibrant' | 'tertiary'
/**
 * Tamanho do botão (Figma: "Tamanhos de botão"). Altura / texto / padding horizontal:
 * xs 36/14/12, sm 40/14/14, md 44/16/16, lg 48/16/20, xl 56/16/24.
 */
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface ButtonProps {
  kind?: ButtonKind
  color?: ButtonColor
  /** Tamanho: `xs` (36 px), `sm` (40), `md` (44, padrão), `lg` (48) ou `xl` (56). */
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  /** Ocupa toda a largura do contêiner. */
  block?: boolean
  /** Botão só de ícone (quadrado com lado igual à altura do `size`: 36 a 56 px). Passe `aria-label`. */
  iconOnly?: boolean
  /**
   * Ícone antes do texto (ou o ícone do `iconOnly`). Componente Lucide, ex.: `Plus`.
   * Renderizado com o tamanho e o traço do Figma para o `size` (xs 16 px, sm 20, md-xl 24). Para outro SVG, use o slot `leading`.
   */
  icon?: Component
  /** Ícone depois do texto. Componente Lucide. Para outro SVG, use o slot `trailing`. */
  iconRight?: Component
  /** Só para `<button>`; ignorado quando o botão é link. */
  type?: 'button' | 'submit' | 'reset'
  /** Link comum (renderiza `<a href>`). Para link externo, passe também `target="_blank"`. */
  href?: string
  /**
   * Rota interna: renderiza o componente de link do app (`NuxtLink` ou `RouterLink`,
   * o que estiver registrado). Sem nenhum dos dois, vira `<a href>` (só com `to` string).
   */
  to?: string | Record<string, unknown>
  /** Força o elemento/componente renderizado (ex.: um link customizado). */
  as?: string | Component
}
