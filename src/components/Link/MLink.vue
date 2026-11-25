<script setup lang="ts">
import type { Component } from 'vue'
import type { LinkProps } from './types'
import { computed } from 'vue'
import { useRouterLink } from '../../utils/routerLink'

const props = defineProps<LinkProps>()

// Fora do Figma (não há link de texto no design): texto na cor da marca, Exo 2
// Regular 14, sublinhado no hover, como o "Esqueci minha senha" do login do
// membros. Classes por extenso para o Tailwind do consumidor.
const classes = 'rounded-sm font-exo2 text-sm font-normal text-[color:var(--link-text)] no-underline underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--link-text)]'

const routerLink = useRouterLink()

const tag = computed<string | Component>(() => {
  if (props.to && !props.href)
    return routerLink() ?? 'a'
  return 'a'
})

const linkAttrs = computed<Record<string, unknown>>(() => {
  if (props.href)
    return { href: props.href }
  if (props.to) {
    if (tag.value === 'a') {
      return typeof props.to === 'string'
        ? { href: props.to }
        : {}
    }
    return { to: props.to }
  }
  return {}
})
</script>

<template>
  <component :is="tag" v-bind="linkAttrs" :class="classes">
    <slot />
  </component>
</template>
