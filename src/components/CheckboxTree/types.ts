/** Item da árvore. Só as folhas (itens sem `children`) entram no v-model. */
export interface CheckboxTreeItem {
  id: string
  label: string
  children?: CheckboxTreeItem[]
}

export interface CheckboxTreeProps {
  /** Estrutura da árvore (quantos níveis precisar). O componente não altera este objeto. */
  items: CheckboxTreeItem[]
  /** Texto de um checkbox de topo que marca/desmarca tudo (ex.: "Todas as áreas"). */
  allLabel?: string
  disabled?: boolean
}
