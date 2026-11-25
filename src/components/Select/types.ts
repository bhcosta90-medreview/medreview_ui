import type { Component } from 'vue'
import type { InputStatus } from '../Input/types'

/** Situação do campo (igual à do MInput). */
export type SelectStatus = InputStatus

export type SelectValue = string | number

export interface SelectOption {
  value: SelectValue
  label: string
  disabled?: boolean
  /** Ícone Lucide à esquerda do item, 20 px. */
  icon?: Component
}

export interface SelectProps {
  options?: SelectOption[]
  /** Rótulo acima da caixa. Sem ele, passe `aria-label`. */
  label?: string
  /** Texto de ajuda abaixo da caixa. */
  helperText?: string
  /** Mensagem de erro: pinta o campo de erro e aparece no lugar do `helperText`. Tem precedência sobre `status`. */
  error?: string
  status?: SelectStatus
  disabled?: boolean
  placeholder?: string
  /** Ícone à esquerda da caixa (componente Lucide), 20 px. */
  icon?: Component
  /** Id do elemento focável (combobox). Sem ele, é gerado com `useId()`. */
  id?: string
  /**
   * Busca controlada pelo consumidor: ao abrir, a caixa vira campo de texto e o
   * termo é emitido em `search` após `searchDebounce` ms. O componente não filtra
   * nem faz requisição: o consumidor troca as `options`.
   */
  searchable?: boolean
  /** Espera (ms) entre a digitação e o evento `search`. */
  searchDebounce?: number
  /** Mostra o item de carregamento no fim da lista e suspende o `load-more`. */
  loading?: boolean
  /** Há mais opções: `load-more` é emitido quando a rolagem chega perto do fim. */
  hasMore?: boolean
  /** Aviso da busca sem resultados (só com `searchable`). */
  noResultsText?: string
  loadingText?: string
}
