<script setup lang="ts">
import type { Component, Slots } from 'vue'
import type { ButtonColor, ButtonKind, ButtonProps, ButtonSize } from './types'
import { computed, useSlots } from 'vue'
import { useRouterLink } from '../../utils/routerLink'

const props = withDefaults(defineProps<ButtonProps>(), {
  kind: 'primary',
  color: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
  block: false,
  iconOnly: false,
  type: 'button',
})

const emit = defineEmits<{ click: [event: MouseEvent] }>()
const slots: Slots = useSlots()

// Valores do Figma (página "-- Buttons"): raio 10, Exo 2 SemiBold, ícone 20.
// Altura, fonte, gap e padding variam por tamanho (mapas abaixo).
// Classes escritas por extenso para o Tailwind do consumidor encontrá-las no
// dist. Hover/pressed usam a variante `interactive:` do preset (não :disabled e
// não aria-disabled), que vale para <button> e <a> e ignora disabled/loading.
const kindColorClasses: Record<Exclude<ButtonKind, 'gradient'>, Record<ButtonColor, string>> = {
  primary: {
    primary: 'border-transparent !bg-[var(--btn-primary-bg)] text-[color:var(--btn-on-primary)] interactive:hover:!bg-[var(--btn-primary-hover-bg)] interactive:active:!bg-[var(--btn-primary-pressed-bg)] interactive:active:text-[color:var(--btn-on-primary-pressed)]',
    vibrant: 'border-transparent !bg-[var(--btn-accent-bg)] text-[color:var(--btn-on-primary)] interactive:hover:!bg-[var(--btn-accent-hover-bg)] interactive:hover:![background-image:linear-gradient(var(--btn-accent-hover-overlay),var(--btn-accent-hover-overlay))] interactive:active:!bg-[var(--btn-primary-pressed-bg)] interactive:active:![background-image:none] interactive:active:text-[color:var(--btn-on-primary-pressed)]',
    tertiary: 'border-[color:var(--btn-neutral-border)] !bg-[var(--btn-neutral-bg)] text-[color:var(--btn-neutral-text)] interactive:hover:border-[color:var(--btn-neutral-hover-bg)] interactive:hover:!bg-[var(--btn-neutral-hover-bg)] interactive:hover:text-[color:var(--btn-neutral-hover-text)] interactive:active:border-[color:var(--btn-neutral-pressed-bg)] interactive:active:!bg-[var(--btn-neutral-pressed-bg)]',
  },
  secondary: {
    primary: 'border-[color:var(--btn-highlight)] !bg-transparent text-[color:var(--btn-highlight)] interactive:hover:!bg-[var(--btn-soft-bg)] interactive:active:border-[color:var(--btn-outline-pressed-border)] interactive:active:!bg-[var(--btn-outline-pressed-bg)] interactive:active:text-[color:var(--btn-outline-pressed-text)]',
    vibrant: 'border-[color:var(--btn-vibrant-outline-border)] !bg-transparent text-[color:var(--btn-highlight)] interactive:hover:border-[color:var(--btn-vibrant-outline-hover-border)] interactive:hover:!bg-[var(--btn-vibrant-outline-hover-bg)] interactive:hover:text-[color:var(--btn-vibrant-outline-hover-text)] interactive:active:border-[color:var(--btn-outline-pressed-border)] interactive:active:!bg-[var(--btn-outline-pressed-bg)] interactive:active:text-[color:var(--btn-outline-pressed-text)]',
    tertiary: 'border-[color:var(--btn-neutral-outline-border)] !bg-transparent text-[color:var(--btn-neutral-outline-text)] interactive:hover:border-transparent interactive:hover:!bg-[var(--btn-neutral-outline-hover-bg)] interactive:hover:text-[color:var(--btn-neutral-outline-hover-text)] interactive:active:border-transparent interactive:active:!bg-[var(--btn-neutral-outline-pressed-bg)] interactive:active:text-[color:var(--btn-neutral-outline-pressed-text)]',
  },
  tertiary: {
    primary: 'border-transparent !bg-transparent text-[color:var(--btn-highlight)] interactive:hover:!bg-[var(--btn-text-hover-bg)] interactive:active:!bg-[var(--btn-text-hover-bg)]',
    vibrant: 'border-transparent !bg-[var(--btn-inverse-bg)] text-[color:var(--btn-inverse-text)] interactive:hover:!bg-[var(--btn-inverse-hover-bg)] interactive:active:!bg-[var(--btn-inverse-hover-bg)]',
    tertiary: 'border-[color:var(--btn-neutral-ghost-border)] !bg-[var(--btn-neutral-ghost-bg)] text-[color:var(--btn-neutral-ghost-text)] [box-shadow:var(--btn-neutral-ghost-shadow)] interactive:hover:!bg-[var(--btn-neutral-ghost-hover-bg)] interactive:hover:text-[color:var(--btn-neutral-ghost-hover-text)] interactive:hover:[box-shadow:var(--btn-neutral-ghost-hover-shadow)] interactive:active:!bg-[var(--btn-neutral-ghost-pressed-bg)] interactive:active:[box-shadow:var(--btn-neutral-ghost-pressed-shadow)]',
  },
}

// kind="gradient": não está no Figma. Fundo = gradiente da marca; hover/pressed
// sobrepõem um véu (claro/escuro) ao gradiente, sem trocar a cor de fundo.
const gradientClasses = 'border-transparent !bg-[var(--btn-primary-bg)] ![background-image:var(--btn-gradient-bg)] text-[color:var(--btn-gradient-text)] interactive:hover:![background-image:linear-gradient(var(--btn-gradient-hover-overlay),var(--btn-gradient-hover-overlay)),var(--btn-gradient-bg)] interactive:active:![background-image:linear-gradient(var(--btn-gradient-pressed-overlay),var(--btn-gradient-pressed-overlay)),var(--btn-gradient-bg)]'

// Escala do Figma (frame "Tamanhos de botão"): altura, fonte e gap por tamanho.
const sizeClasses: Record<ButtonSize, string> = {
  xs: 'h-9 gap-1 text-sm',
  sm: 'h-10 gap-1.5 text-sm',
  md: 'h-11 gap-1.5 text-base',
  lg: 'h-12 gap-2 text-base',
  xl: 'h-14 gap-2 text-base',
}

const iconOnlySizeClasses: Record<ButtonSize, string> = {
  xs: 'w-9 px-0',
  sm: 'w-10 px-0',
  md: 'w-11 px-0',
  lg: 'w-12 px-0',
  xl: 'w-14 px-0',
}

// Padding horizontal do Figma (12/14/16/20/24); o lado com ícone tem 2 px a menos.
const paddingLeftClasses: Record<ButtonSize, { text: string, icon: string }> = {
  xs: { text: 'pl-3', icon: 'pl-2.5' },
  sm: { text: 'pl-3.5', icon: 'pl-3' },
  md: { text: 'pl-4', icon: 'pl-3.5' },
  lg: { text: 'pl-5', icon: 'pl-[18px]' },
  xl: { text: 'pl-6', icon: 'pl-[22px]' },
}

const paddingRightClasses: Record<ButtonSize, { text: string, icon: string }> = {
  xs: { text: 'pr-3', icon: 'pr-2.5' },
  sm: { text: 'pr-3.5', icon: 'pr-3' },
  md: { text: 'pr-4', icon: 'pr-3.5' },
  lg: { text: 'pr-5', icon: 'pr-[18px]' },
  xl: { text: 'pr-6', icon: 'pr-[22px]' },
}

const disabledClasses: Record<ButtonColor, string> = {
  primary: 'cursor-not-allowed border-transparent !bg-[var(--btn-disabled-bg)] text-[color:var(--btn-disabled-text)]',
  vibrant: 'cursor-not-allowed border-[color:var(--btn-disabled-border)] !bg-[var(--btn-disabled-bg)] text-[color:var(--btn-disabled-text)]',
  tertiary: 'cursor-not-allowed border-transparent !bg-[var(--btn-disabled-bg)] text-[color:var(--btn-disabled-text)]',
}

// Ícone por tamanho (Figma: "Botão ícone + texto" e "Tamanhos Botão Ícone"):
// xs 16 px / traço 1,25 px, sm 20 / 1,5, md-xl 24 / 2. O traço do Figma é em px
// reais; o stroke-width do Lucide é medido na grade de 24, então vira
// traço × 24 / tamanho (xs 1,875, sm 1,8, md-xl 2).
const iconSizes: Record<ButtonSize, { size: number, stroke: number, box: string }> = {
  xs: { size: 16, stroke: 1.875, box: 'size-4' },
  sm: { size: 20, stroke: 1.8, box: 'size-5' },
  md: { size: 24, stroke: 2, box: 'size-6' },
  lg: { size: 24, stroke: 2, box: 'size-6' },
  xl: { size: 24, stroke: 2, box: 'size-6' },
}

const iconSize = computed(() => iconSizes[props.size])

const inactive = computed<boolean>(() => props.disabled || props.loading)
const hasLeading = computed<boolean>(() => props.loading || !!props.icon || !!slots.leading)
const hasTrailing = computed<boolean>(() => !!props.iconRight || !!slots.trailing)

const paddingClasses = computed(() => {
  if (props.iconOnly)
    return iconOnlySizeClasses[props.size]
  const left = paddingLeftClasses[props.size]
  const right = paddingRightClasses[props.size]
  return [
    hasLeading.value ? left.icon : left.text,
    hasTrailing.value ? right.icon : right.text,
  ]
})

// Elemento renderizado: <button>, <a href> ou o link de rota do app.
// `to` usa NuxtLink/RouterLink se estiverem registrados (o pacote não depende de
// vue-router). Link inativo (disabled/loading) vira <a> sem href: <a> não tem
// `disabled`, então usamos aria-disabled e tiramos do Tab.
const routerLink = useRouterLink()

const isLink = computed<boolean>(() => !!(props.href || props.to || props.as))

const tag = computed<string | Component>(() => {
  if (props.as) {
    return inactive.value && isLink.value
      ? 'a'
      : props.as
  }
  if (!props.href && !props.to)
    return 'button'
  if (inactive.value || props.href)
    return 'a'
  return routerLink() ?? 'a'
})

const elementAttrs = computed<Record<string, unknown>>(() => {
  if (tag.value === 'button')
    return { type: props.type, disabled: inactive.value }
  if (inactive.value)
    return { 'role': 'link', 'aria-disabled': 'true', 'tabindex': -1 }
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

const variantClasses = computed<string>(() => {
  if (props.kind === 'gradient')
    return props.disabled ? disabledClasses.primary : gradientClasses
  return props.disabled ? disabledClasses[props.color] : kindColorClasses[props.kind][props.color]
})

const classes = computed(() => [
  'inline-flex select-none no-underline items-center justify-center whitespace-nowrap rounded-[10px] border border-solid font-exo2 font-semibold leading-none transition-colors',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--btn-primary-bg)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--color-background)]',
  sizeClasses[props.size],
  paddingClasses.value,
  variantClasses.value,
  props.loading && !props.disabled
    ? 'cursor-wait'
    : '',
  props.block ? 'w-full' : '',
])

function onClick(event: MouseEvent) {
  if (inactive.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <component
    :is="tag"
    v-bind="elementAttrs"
    :class="classes"
    :aria-busy="loading || undefined"
    @click="onClick"
  >
    <svg
      v-if="loading"
      data-testid="m-button-spinner"
      class="shrink-0 animate-spin" :class="[iconSize.box]"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    </svg>
    <span v-else-if="icon || $slots.leading" class="inline-flex shrink-0 items-center justify-center" :class="[iconSize.box]" data-testid="m-button-leading">
      <slot name="leading">
        <component :is="icon" :size="iconSize.size" :stroke-width="iconSize.stroke" aria-hidden="true" />
      </slot>
    </span>
    <slot v-if="!(iconOnly && (loading || icon))" />
    <span v-if="hasTrailing && !iconOnly" class="inline-flex shrink-0 items-center justify-center" :class="[iconSize.box]" data-testid="m-button-trailing">
      <slot name="trailing">
        <component :is="iconRight" :size="iconSize.size" :stroke-width="iconSize.stroke" aria-hidden="true" />
      </slot>
    </span>
  </component>
</template>
