export interface LinkProps {
  /** Link comum (renderiza `<a href>`). Para link externo, passe também `target="_blank"`. */
  href?: string
  /**
   * Rota interna: renderiza o componente de link do app (`NuxtLink` ou `RouterLink`,
   * o que estiver registrado). Sem nenhum dos dois, vira `<a href>` (só com `to` string).
   */
  to?: string | Record<string, unknown>
}
