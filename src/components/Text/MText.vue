<script setup lang="ts">
import type { TextProps, TextVariant } from './types'
import { computed } from 'vue'
import { textTags } from '../../tokens/typography'

const props = withDefaults(defineProps<TextProps>(), {
  variant: 'body-2',
})

// Classes da escala (preset, `src/tokens/typography.ts`), por extenso para o
// Tailwind do consumidor encontrá-las no dist. Sem cor: o texto herda.
const variantClasses: Record<TextVariant, string> = {
  'display-1': 'text-ds-display-1',
  'display-2': 'text-ds-display-2',
  'display-3': 'text-ds-display-3',
  'title-1': 'text-ds-title-1',
  'title-2': 'text-ds-title-2',
  'title-3': 'text-ds-title-3',
  'body-1': 'text-ds-body-1',
  'body-2': 'text-ds-body-2',
  'body-3': 'text-ds-body-3',
  'helper': 'text-ds-helper',
  'subtitle': 'text-ds-subtitle',
  'secondary-1': 'text-ds-secondary-1',
  'secondary-2': 'text-ds-secondary-2',
  'secondary-3': 'text-ds-secondary-3',
}

const tag = computed(() => props.as || textTags[props.variant])
</script>

<template>
  <component :is="tag" :class="variantClasses[variant]">
    <slot />
  </component>
</template>
