import type { Component } from 'vue'

/** Situação do campo (Figma: Status). */
export type InputStatus = 'default' | 'error' | 'success'

/** Tipos de texto suportados. `password` liga o botão de mostrar/ocultar. */
export type InputType = 'text' | 'email' | 'password' | 'tel' | 'url' | 'search'

/** Formato do botão de mostrar/ocultar a senha: olho (Figma) ou texto ("Mostrar"/"Esconder"). */
export type PasswordToggle = 'icon' | 'text'

export interface InputProps {
  type?: InputType
  /** Rótulo acima da caixa. Sem ele, passe `aria-label`. */
  label?: string
  /** Texto de ajuda abaixo da caixa. */
  helperText?: string
  /**
   * Mensagem de erro: pinta o campo de erro, aparece no lugar do `helperText` e
   * marca `aria-invalid`. Tem precedência sobre `status`.
   */
  error?: string
  /** Situação do campo. Use `error` quando houver mensagem. */
  status?: InputStatus
  disabled?: boolean
  placeholder?: string
  /**
   * Ícone à direita (componente Lucide, ex.: `Mail`), 16 px. Ignorado em
   * `type="password"`, onde o lugar é do botão de mostrar/ocultar.
   */
  icon?: Component
  /** Formato do botão de mostrar/ocultar da senha. */
  passwordToggle?: PasswordToggle
  /** Texto (ou rótulo acessível, no formato ícone) para mostrar a senha. */
  showLabel?: string
  /** Texto (ou rótulo acessível, no formato ícone) para ocultar a senha. */
  hideLabel?: string
  /** Id do `<input>`. Sem ele, é gerado com `useId()`. */
  id?: string
}
