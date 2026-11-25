<script setup lang="ts">
// Nó interno do MCheckboxTree (não exportado): o checkbox do item e, abaixo,
// os filhos, recursivamente.
import { computed } from 'vue'
import MCheckbox from '../Checkbox/MCheckbox.vue'
import { leafIds, stateOf } from './tree'
import type { CheckboxTreeItem } from './types'

const props = defineProps<{
  item: CheckboxTreeItem
  selected: ReadonlySet<string>
  disabled?: boolean
}>()

const emit = defineEmits<{ toggle: [leaves: string[], value: boolean] }>()

const leaves = computed<string[]>(() => leafIds(props.item))
const state = computed(() => stateOf(leaves.value, props.selected))
</script>

<template>
  <li class="flex flex-col gap-3">
    <MCheckbox
      :model-value="state === 'checked'"
      :indeterminate="state === 'partial'"
      :label="item.label"
      :disabled="disabled"
      :data-tree-id="item.id"
      @update:model-value="value => emit('toggle', leaves, value)"
    />
    <ul
      v-if="item.children?.length"
      class="ml-2.5 flex list-none flex-col gap-3 border-0 border-l border-solid border-[color:var(--checkbox-border)] p-0 pl-6"
    >
      <CheckboxTreeNode
        v-for="child in item.children"
        :key="child.id"
        :item="child"
        :selected="selected"
        :disabled="disabled"
        @toggle="(ids, value) => emit('toggle', ids, value)"
      />
    </ul>
  </li>
</template>
