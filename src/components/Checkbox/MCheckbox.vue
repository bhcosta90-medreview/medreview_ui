<script setup lang="ts">
import type { CheckboxProps } from './types'
import { computed, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<CheckboxProps>(), { disabled: false })

const checked = defineModel<boolean>({ default: false })
/** Parcialmente marcado ("Style 2" do Figma). Sai desse estado ao ser clicado. */
const indeterminate = defineModel<boolean>('indeterminate', { default: false })

const attrs = useAttrs()
const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

const autoId = useId()
const inputId = computed<string>(() => props.id ?? autoId)

// Clicar no estado parcial sempre marca, mesmo que o valor já fosse true (o
// navegador só inverteria o `checked`; como o model não muda, o DOM é corrigido aqui).
function onChange(event: Event) {
  const el = event.target as HTMLInputElement
  if (indeterminate.value) {
    indeterminate.value = false
    el.checked = true
    checked.value = true
    return
  }
  checked.value = el.checked
}

type Visual = 'unchecked' | 'checked' | 'indeterminate'
const visual = computed<Visual>(() => (indeterminate.value
  ? 'indeterminate'
  : checked.value ? 'checked' : 'unchecked'))

// Valores do Figma (página "-- Checkbox"): caixa 20×20, raio 4, borda 1; gap 10
// até o texto (Exo 2 Regular 16, altura de linha 24); hover pinta a borda com a
// primária; foco = anel de 3 px, raio 6, 1 px para fora da caixa. Classes por
// extenso para o Tailwind do consumidor.
// O <label> é inline-flex: sem `align-middle`, ele se alinha pela linha de base
// do primeiro item (a caixa), que muda quando o ✓ aparece e desloca a linha ~2 px.
const boxClasses: Record<Visual, string> = {
  unchecked: 'border-[color:var(--checkbox-border)] bg-[var(--checkbox-bg)] group-hover:border-[color:var(--checkbox-active)] peer-focus-visible:border-[color:var(--checkbox-active)]',
  checked: 'border-[color:var(--checkbox-active)] bg-[var(--checkbox-active)] text-[color:var(--checkbox-mark)]',
  indeterminate: 'border-[color:var(--checkbox-active)] bg-[var(--checkbox-bg)]',
}
const boxDisabledClasses: Record<Visual, string> = {
  unchecked: 'border-[color:var(--checkbox-disabled-border)] bg-[var(--checkbox-disabled-bg)]',
  checked: 'border-[color:var(--checkbox-disabled-mark)] bg-[var(--checkbox-disabled-mark)] text-[color:var(--checkbox-mark)]',
  indeterminate: 'border-[color:var(--checkbox-disabled-mark)] bg-[var(--checkbox-bg)]',
}

const labelClasses = computed<string>(() => {
  if (props.disabled)
    return 'text-[color:var(--checkbox-disabled-text)]'
  return visual.value === 'unchecked'
    ? 'text-[color:var(--checkbox-label)]'
    : 'text-[color:var(--checkbox-checked-label)]'
})
</script>

<template>
  <label
    v-bind="rootAttrs"
    :for="inputId"
    class="group inline-flex select-none items-center gap-2.5 align-middle font-exo2 text-base leading-6"
    :class="disabled ? 'cursor-not-allowed' : 'cursor-pointer'"
  >
    <span class="relative inline-flex size-5 shrink-0">
      <!-- `indeterminate` não tem atributo HTML, só a propriedade do DOM (.prop).
           Com ela, o leitor de tela anuncia "parcialmente marcado". -->
      <input
        v-bind="inputAttrs"
        :id="inputId"
        type="checkbox"
        class="peer sr-only"
        :checked="checked"
        :indeterminate.prop="indeterminate"
        :disabled="disabled"
        :value="value"
        @change="onChange"
      >
      <span
        class="pointer-events-none flex size-5 items-center justify-center rounded border border-solid transition-colors"
        :class="disabled ? boxDisabledClasses[visual] : boxClasses[visual]"
        data-testid="m-checkbox-box"
      >
        <!-- ✓ do Figma (9,8 × 6,8), na cor da superfície. -->
        <svg
          v-if="visual === 'checked'"
          width="9.8"
          height="6.8"
          viewBox="0 0 9.8 6.8"
          fill="currentColor"
          stroke="currentColor"
          stroke-width="0.8"
          aria-hidden="true"
          data-testid="m-checkbox-check"
        >
          <path d="M9.33747 0.479495C9.23511 0.373502 9.07428 0.373502 8.97192 0.479495L3.63503 5.83975C3.59117 5.88517 3.53268 5.88517 3.48882 5.83975L0.842304 3.17476C0.739953 3.06877 0.579115 3.06877 0.476764 3.17476C0.374412 3.28076 0.374412 3.44732 0.476764 3.55331L3.12328 6.2183C3.24025 6.33943 3.40109 6.4 3.5473 6.4C3.70814 6.4 3.85436 6.33943 3.97133 6.2183L9.30822 0.858044C9.42519 0.752051 9.42519 0.585489 9.33747 0.479495Z" />
        </svg>
        <span
          v-else-if="visual === 'indeterminate'"
          class="size-2.5 rounded-[2px]"
          :class="disabled ? 'bg-[var(--checkbox-disabled-mark)]' : 'bg-[var(--checkbox-active)]'"
          data-testid="m-checkbox-dash"
        />
      </span>
      <!-- Anel do estado "Focused": só no foco por teclado. -->
      <span
        class="pointer-events-none absolute -inset-px rounded-md border-[3px] border-solid border-[color:var(--checkbox-focus-ring)] opacity-0 peer-focus-visible:opacity-100"
        aria-hidden="true"
      />
    </span>
    <span v-if="label || $slots.default" :class="labelClasses">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
