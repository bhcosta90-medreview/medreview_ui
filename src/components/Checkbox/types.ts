export interface CheckboxProps {
  /** Texto ao lado da caixa (também há o slot default). Sem texto, passe `aria-label`. */
  label?: string
  disabled?: boolean
  /** Id do `<input>`. Sem ele, é gerado com `useId()`. */
  id?: string
  /** Valor enviado no formulário quando marcado (padrão do navegador: "on"). */
  value?: string
}
