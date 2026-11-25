<script setup lang="ts">
import type { InputProps, InputStatus } from './types'
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<InputProps>(), {
  type: 'text',
  status: 'default',
  disabled: false,
  passwordToggle: 'icon',
  showLabel: 'Mostrar',
  hideLabel: 'Esconder',
})

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()

// Atributos nativos (name, autocomplete, required, aria-label, eventos…) vão
// para o <input>; class/style ficam no elemento raiz.
const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const inputAttrs = computed(() => {
  const { class: _class, style: _style, 'aria-describedby': _describedBy, ...rest } = attrs
  return rest
})

const autoId = useId()
const inputId = computed<string>(() => props.id ?? autoId)
const messageId = computed<string>(() => `${inputId.value}-message`)

const isPassword = computed<boolean>(() => props.type === 'password')
const revealed = ref(false)
const nativeType = computed<string>(() => (isPassword.value && revealed.value
  ? 'text'
  : props.type))
const toggleLabel = computed<string>(() => (revealed.value ? props.hideLabel : props.showLabel))

const currentStatus = computed<InputStatus>(() => (props.error ? 'error' : props.status))
const message = computed<string | undefined>(() => props.error || props.helperText || undefined)
const describedBy = computed<string | undefined>(() => {
  const ids = [
    attrs['aria-describedby'] as string | undefined,
    message.value ? messageId.value : undefined,
  ]
  return ids.filter(Boolean).join(' ') || undefined
})

// Valores do Figma (página "-- TextField"): caixa com altura 44, padding 16,
// gap 10, raio 14, borda 1; label Exo 2 Medium 16; texto 16; ajuda 14; gap 8
// entre label, caixa e ajuda; ícone 16. Erro e sucesso mantêm a cor da borda
// em hover e foco. Classes por extenso para o Tailwind do consumidor.
const boxClasses: Record<InputStatus, string> = {
  default: 'border-[color:var(--input-border)] bg-[var(--input-bg)] [&:not(:focus-within):hover]:border-[color:var(--input-hover-border)] focus-within:border-[color:var(--input-focus-border)]',
  error: 'border-[color:var(--input-error)] bg-[var(--input-bg)]',
  success: 'border-[color:var(--input-success)] bg-[var(--input-bg)]',
}
const boxDisabledClasses = 'cursor-not-allowed border-[color:var(--input-disabled-border)] bg-[var(--input-disabled-bg)]'

const iconClasses: Record<InputStatus, string> = {
  default: 'text-[color:var(--input-icon)]',
  error: 'text-[color:var(--input-error)]',
  success: 'text-[color:var(--input-success)]',
}

const messageClasses: Record<InputStatus, string> = {
  default: 'text-[color:var(--input-helper)]',
  error: 'text-[color:var(--input-error-text)]',
  success: 'text-[color:var(--input-success-text)]',
}

const disabledText = 'text-[color:var(--input-disabled-text)]'

// Ícone do Figma: 16 px com traço de 1 px. O stroke-width do Lucide é medido na
// grade de 24, então 1 × 24/16 = 1,5.
const ICON_SIZE = 16
const ICON_STROKE = 1.5

const showIcon = computed<boolean>(() => !isPassword.value && !!props.icon)
</script>

<template>
  <div v-bind="rootAttrs" class="flex flex-col gap-2 font-exo2">
    <label
      v-if="label"
      :for="inputId"
      class="text-base font-medium leading-normal"
      :class="disabled ? disabledText : 'text-[color:var(--input-label)]'"
    >{{ label }}</label>

    <div
      class="flex h-11 items-center gap-2.5 rounded-[14px] border border-solid px-4 transition-colors"
      :class="disabled ? boxDisabledClasses : boxClasses[currentStatus]"
      data-testid="m-input-box"
    >
      <input
        v-bind="inputAttrs"
        :id="inputId"
        v-model="model"
        :type="nativeType"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-invalid="currentStatus === 'error' || undefined"
        :aria-describedby="describedBy"
        class="h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-exo2 text-base leading-[25.888px] shadow-none outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed placeholder:text-[color:var(--input-placeholder)] disabled:placeholder:text-[color:var(--input-disabled-text)]"
        :class="disabled ? disabledText : 'text-[color:var(--input-text)]'"
      >

      <button
        v-if="isPassword && passwordToggle === 'text'"
        type="button"
        :disabled="disabled"
        :aria-controls="inputId"
        class="shrink-0 rounded font-exo2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--input-focus-border)] disabled:cursor-not-allowed"
        :class="disabled ? disabledText : 'text-[color:var(--input-toggle-text)] hover:underline'"
        data-testid="m-input-toggle"
        @click="revealed = !revealed"
      >
        {{ toggleLabel }}
      </button>

      <button
        v-else-if="isPassword"
        type="button"
        :disabled="disabled"
        :aria-label="toggleLabel"
        :title="toggleLabel"
        :aria-controls="inputId"
        class="inline-flex size-4 shrink-0 items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--input-focus-border)] disabled:cursor-not-allowed"
        :class="disabled ? disabledText : iconClasses[currentStatus]"
        data-testid="m-input-toggle"
        @click="revealed = !revealed"
      >
        <!-- Eye / EyeOff do Lucide (ISC), inline para o pacote não depender do Lucide. -->
        <svg
          :width="ICON_SIZE"
          :height="ICON_SIZE"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          :stroke-width="ICON_STROKE"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <template v-if="revealed">
            <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
            <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
            <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
            <path d="m2 2 20 20" />
          </template>
          <template v-else>
            <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
            <circle cx="12" cy="12" r="3" />
          </template>
        </svg>
      </button>

      <span
        v-else-if="showIcon"
        class="inline-flex size-4 shrink-0 items-center justify-center"
        :class="disabled ? disabledText : iconClasses[currentStatus]"
        data-testid="m-input-icon"
      >
        <component :is="icon" :size="ICON_SIZE" :stroke-width="ICON_STROKE" aria-hidden="true" />
      </span>
    </div>

    <p
      v-if="message"
      :id="messageId"
      class="text-sm leading-[1.25]"
      :class="disabled ? disabledText : messageClasses[currentStatus]"
    >
      {{ message }}
    </p>
  </div>
</template>
