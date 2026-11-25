import type { CheckboxTreeItem } from './types'

export type NodeState = 'checked' | 'partial' | 'unchecked'

/** Ids das folhas de um item (o próprio id, se ele for folha), na ordem da árvore. */
export function leafIds(item: CheckboxTreeItem): string[] {
  return item.children?.length
    ? item.children.flatMap(leafIds)
    : [item.id]
}

/** Estado derivado: todas as folhas marcadas, algumas ou nenhuma. */
export function stateOf(leaves: string[], selected: ReadonlySet<string>): NodeState {
  const count = leaves.filter(id => selected.has(id)).length
  if (count === 0)
    return 'unchecked'
  return count === leaves.length
    ? 'checked'
    : 'partial'
}

/**
 * Marca ou desmarca as folhas informadas e devolve o novo v-model: as folhas
 * marcadas na ordem da árvore, seguidas dos ids que não pertencem à árvore
 * (o componente não descarta o que não conhece).
 */
export function toggleLeaves(current: string[], items: CheckboxTreeItem[], leaves: string[], value: boolean): string[] {
  const selected = new Set(current)
  for (const id of leaves) {
    if (value)
      selected.add(id)
    else
      selected.delete(id)
  }
  const treeLeaves = items.flatMap(leafIds)
  const known = new Set(treeLeaves)
  return [
    ...treeLeaves.filter(id => selected.has(id)),
    ...current.filter(id => !known.has(id)),
  ]
}
