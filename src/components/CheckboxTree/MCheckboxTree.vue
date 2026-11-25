<script setup lang="ts">
import type { CheckboxTreeProps } from './types'
import { computed } from 'vue'
import MCheckbox from '../Checkbox/MCheckbox.vue'
import CheckboxTreeNode from './CheckboxTreeNode.vue'
import { leafIds, stateOf, toggleLeaves } from './tree'

// Fora do Figma: árvore de checkboxes (ex.: filtro área → especialidade → tema)
// montada com o MCheckbox. Recuo de 34 px por nível (10 até o centro da caixa +
// linha guia + 24), linha guia na cor da borda do checkbox, 12 px entre itens.
const props = withDefaults(defineProps<CheckboxTreeProps>(), { disabled: false })

/** Ids das folhas marcadas. Os níveis acima são derivados (marcado/parcial). */
const model = defineModel<string[]>({
  default: () => [],
})

const selected = computed<ReadonlySet<string>>(() => new Set(model.value))
const allLeaves = computed<string[]>(() => props.items.flatMap(leafIds))
const allState = computed(() => stateOf(allLeaves.value, selected.value))

function toggle(leaves: string[], value: boolean) {
  model.value = toggleLeaves(model.value, props.items, leaves, value)
}

const listClasses = 'm-0 flex list-none flex-col gap-3 p-0'
const nestedClasses = 'ml-2.5 border-0 border-l border-solid border-[color:var(--checkbox-border)] pl-6'
</script>

<template>
  <div class="flex flex-col gap-3">
    <MCheckbox
      v-if="allLabel"
      :model-value="allState === 'checked'"
      :indeterminate="allState === 'partial'"
      :label="allLabel"
      :disabled="disabled"
      data-tree-id="__all__"
      @update:model-value="value => toggle(allLeaves, value)"
    />
    <ul :class="[listClasses, allLabel ? nestedClasses : '']">
      <CheckboxTreeNode
        v-for="item in items"
        :key="item.id"
        :item="item"
        :selected="selected"
        :disabled="disabled"
        @toggle="toggle"
      />
    </ul>
  </div>
</template>
