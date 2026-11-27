export interface CardProps {
  /**
   * Tag renderizada (padrão `div`). Troque pela que dá sentido ao conteúdo
   * (`section`, `article`, `li`) sem mudar o visual. Não use `button`: o
   * reset do membros zera o fundo de botões; para card clicável, aguarde o
   * card dos Organismos (com hover).
   */
  as?: string
}
