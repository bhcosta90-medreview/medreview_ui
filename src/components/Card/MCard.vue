<script setup lang="ts">
import type { CardProps } from './types'

withDefaults(defineProps<CardProps>(), {
  as: 'div',
})

// Figma, página "-- Cards" (nó 2026:6): bg-surface-default, raio 20, sombra
// "Shadows/Cards" só no claro (tokens --card-*), conteúdo cortado nas bordas.
// Sem padding nem cor de texto: quem usa define o espaçamento e o texto herda.
const classes = 'overflow-hidden rounded-[20px] bg-[var(--card-bg)] [box-shadow:var(--card-shadow)]'
</script>

<template>
  <component :is="as" :class="classes">
    <slot />
  </component>
</template>
