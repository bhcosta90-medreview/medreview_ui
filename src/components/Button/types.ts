import type { Component } from 'vue'

/**
 * Estilo do botão (Figma: Kind). primary = preenchido, secondary = contorno, tertiary = só texto.
 * gradient = preenchido com o gradiente da marca (fora do Figma, vem do login do membros); ignora `color`.
 */
export type ButtonKind = 'primary' | 'secondary' | 'tertiary' | 'gradient'
/** Cor do botão (Figma: Color). primary = marca, vibrant = destaque, tertiary = neutro. */
export type ButtonColor = 'primary' | 'vibrant' | 'tertiary'
/**
 * Altura do botão. md = 40 px (Figma). lg = 48 px, fora do Figma: criado para os
 * botões de ação principal do membros (ex.: "Atualizar informações" do perfil).
 */
export type ButtonSize = 'md' | 'lg'

export interface ButtonProps {
  kind?: ButtonKind
  color?: ButtonColor
  /** Altura: `md` (40 px, padrão) ou `lg` (48 px, fora do Figma). */
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  /** Ocupa toda a largura do contêiner. */
  block?: boolean
  /** Botão só de ícone (quadrado 40×40, ou 48×48 com `size="lg"`). Passe `aria-label`. */
  iconOnly?: boolean
  /**
   * Ícone antes do texto (ou o ícone do `iconOnly`). Componente Lucide, ex.: `Plus`.
   * Renderizado com 20 px e traço do Figma. Para outro SVG, use o slot `leading`.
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
