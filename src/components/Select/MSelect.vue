<script setup lang="ts">
import type { SelectOption, SelectProps, SelectStatus, SelectValue } from './types'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, useId, watch } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<SelectProps>(), {
  options: () => [],
  status: 'default',
  disabled: false,
  searchable: false,
  searchDebounce: 300,
  loading: false,
  hasMore: false,
  noResultsText: 'Nenhum resultado encontrado',
  loadingText: 'Carregando...',
})

const emit = defineEmits<{
  change: [option: SelectOption | null]
  search: [term: string]
  loadMore: []
}>()

const model = defineModel<SelectValue | null>({ default: null })
const attrs = useAttrs()

const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const controlAttrs = computed(() => {
  const { class: _class, style: _style, 'aria-describedby': _describedBy, ...rest } = attrs
  return rest
})

const autoId = useId()
const controlId = computed<string>(() => props.id ?? autoId)
const listboxId = computed<string>(() => `${controlId.value}-listbox`)
const messageId = computed<string>(() => `${controlId.value}-message`)
const optionId = (index: number): string => `${listboxId.value}-option-${index}`

const currentStatus = computed<SelectStatus>(() => (props.error ? 'error' : props.status))
const message = computed<string | undefined>(() => props.error || props.helperText || undefined)
const describedBy = computed<string | undefined>(() => {
  const ids = [
    attrs['aria-describedby'] as string | undefined,
    message.value ? messageId.value : undefined,
  ]
  return ids.filter(Boolean).join(' ') || undefined
})

// A busca troca as `options`; a última opção escolhida fica guardada para o
// rótulo não sumir quando ela sai da lista.
const remembered = ref<SelectOption | null>(null)
const selectedOption = computed<SelectOption | null>(() => {
  if (model.value === null || model.value === undefined)
    return null
  return props.options.find(o => o.value === model.value)
    ?? (remembered.value?.value === model.value
      ? remembered.value
      : null)
})
watch(selectedOption, (option) => {
  if (option)
    remembered.value = option
}, { immediate: true })
const selectedLabel = computed<string>(() => selectedOption.value?.label ?? '')

const root = ref<HTMLElement>()
const control = ref<HTMLElement>()
const listbox = ref<HTMLElement>()
const open = ref(false)
const activeIndex = ref(-1)
const term = ref('')

const isEnabled = (index: number): boolean => !!props.options[index] && !props.options[index].disabled
const firstEnabled = (): number => props.options.findIndex(o => !o.disabled)
function lastEnabled(): number {
  for (let i = props.options.length - 1; i >= 0; i--) {
    if (isEnabled(i))
      return i
  }
  return -1
}

function scrollActiveIntoView() {
  nextTick(() => {
    const el = activeIndex.value >= 0
      ? document.getElementById(optionId(activeIndex.value))
      : null
    el?.scrollIntoView?.({ block: 'nearest' })
  })
}

function openList() {
  if (props.disabled || open.value)
    return
  open.value = true
  const selected = props.options.findIndex(o => o.value === model.value)
  activeIndex.value = isEnabled(selected)
    ? selected
    : firstEnabled()
  scrollActiveIntoView()
}

let searchTimer: ReturnType<typeof setTimeout> | undefined
let lastSearched = ''

function closeList() {
  if (!open.value)
    return
  open.value = false
  activeIndex.value = -1
  clearTimeout(searchTimer)
  term.value = ''
  // Busca pela metade: avisa o consumidor para voltar à lista sem filtro.
  if (lastSearched !== '') {
    lastSearched = ''
    emit('search', '')
  }
}

function choose(index: number) {
  const option = props.options[index]
  if (!option || option.disabled)
    return
  remembered.value = option
  model.value = option.value
  emit('change', option)
  closeList()
  control.value?.focus()
}

function move(step: 1 | -1) {
  let i = activeIndex.value
  if (i < 0) {
    activeIndex.value = step === 1
      ? firstEnabled()
      : lastEnabled()
  }
  else {
    for (i += step; i >= 0 && i < props.options.length; i += step) {
      if (isEnabled(i)) {
        activeIndex.value = i
        break
      }
    }
  }
  scrollActiveIntoView()
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled)
    return
  const { key } = event
  const isSpace = key === ' ' && !props.searchable

  if (!open.value) {
    if (key === 'Enter' || isSpace || key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      openList()
    }
    return
  }

  switch (key) {
    case 'ArrowDown':
    case 'ArrowUp':
      event.preventDefault()
      move(key === 'ArrowDown'
        ? 1
        : -1)
      break
    case 'Home':
    case 'End':
      if (props.searchable)
        break
      event.preventDefault()
      activeIndex.value = key === 'Home'
        ? firstEnabled()
        : lastEnabled()
      scrollActiveIntoView()
      break
    case 'Enter':
      event.preventDefault()
      choose(activeIndex.value)
      break
    case 'Escape':
      event.preventDefault()
      closeList()
      break
    case 'Tab':
      closeList()
      break
    default:
      if (isSpace) {
        event.preventDefault()
        choose(activeIndex.value)
      }
  }
}

const chevron = ref<HTMLElement>()

function onBoxClick(event: MouseEvent) {
  if (props.disabled)
    return
  control.value?.focus()
  const onChevron = !!chevron.value?.contains(event.target as Node)
  if (open.value && (!props.searchable || onChevron))
    closeList()
  else
    openList()
}

function onInput(event: Event) {
  term.value = (event.target as HTMLInputElement).value
  openList()
  activeIndex.value = -1
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    lastSearched = term.value
    emit('search', term.value)
  }, props.searchDebounce)
}

// Distância do fim da lista (≈ um item) que já dispara o `load-more`. O
// `loadMoreAt` evita repetir o pedido enquanto a lista não cresce.
const LOAD_MORE_THRESHOLD = 48
let loadMoreAt = -1

watch(() => props.options, () => {
  if (open.value && !isEnabled(activeIndex.value))
    activeIndex.value = -1
  loadMoreAt = -1
})

function onScroll() {
  const el = listbox.value
  if (!el || !props.hasMore || props.loading || loadMoreAt === props.options.length)
    return
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - LOAD_MORE_THRESHOLD) {
    loadMoreAt = props.options.length
    emit('loadMore')
  }
}

function onDocumentMousedown(event: MouseEvent) {
  if (open.value && !root.value?.contains(event.target as Node))
    closeList()
}
onMounted(() => document.addEventListener('mousedown', onDocumentMousedown))
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentMousedown)
  clearTimeout(searchTimer)
})

const showList = computed<boolean>(() => open.value && (props.options.length > 0 || props.loading || props.searchable))
const showEmpty = computed<boolean>(() => props.searchable && !props.loading && props.options.length === 0)
const inputValue = computed<string>(() => (open.value ? term.value : selectedLabel.value))
const inputPlaceholder = computed<string | undefined>(() => (open.value && selectedLabel.value) || props.placeholder)
const activeDescendant = computed<string | undefined>(() => (open.value && activeIndex.value >= 0
  ? optionId(activeIndex.value)
  : undefined))

// Valores do Figma (página "-- Dropdown"): caixa igual à do MInput (altura 44,
// padding 16, gap 10, raio 14, borda 1). No foco (State=Selected) a borda é de
// 2 px: o segundo pixel é uma sombra interna, para o conteúdo não se mexer.
const boxClasses: Record<SelectStatus, string> = {
  default: 'border-[color:var(--input-border)] bg-[var(--input-bg)] [&:not(:focus-within):hover]:border-[color:var(--input-hover-border)] focus-within:border-[color:var(--input-focus-border)] focus-within:[box-shadow:inset_0_0_0_1px_var(--input-focus-border)]',
  error: 'border-[color:var(--input-error)] bg-[var(--input-bg)]',
  success: 'border-[color:var(--input-success)] bg-[var(--input-bg)]',
}
// Desabilitado no Figma não tem borda.
const boxDisabledClasses = 'cursor-not-allowed border-transparent bg-[var(--input-disabled-bg)]'

const iconClasses: Record<SelectStatus, string> = {
  default: 'text-[color:var(--select-icon)]',
  error: 'text-[color:var(--input-error)]',
  success: 'text-[color:var(--input-success)]',
}

const messageClasses: Record<SelectStatus, string> = {
  default: 'text-[color:var(--input-helper)]',
  error: 'text-[color:var(--input-error-text)]',
  success: 'text-[color:var(--input-success-text)]',
}

const disabledText = 'text-[color:var(--input-disabled-text)]'
const controlClasses = 'h-full min-w-0 flex-1 border-0 !bg-transparent p-0 text-left font-exo2 text-base leading-[25.888px] shadow-none outline-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed'

// Itens: altura 48, padding 8/24, gap 8, raio 6; lista com padding 4, gap 2, raio 16.
type ItemState = 'idle' | 'active' | 'disabled'
const itemClasses: Record<ItemState, string> = {
  idle: 'cursor-pointer text-[color:var(--select-item-text)]',
  active: 'cursor-pointer bg-[var(--select-item-active-bg)] text-[color:var(--select-item-active-text)]',
  disabled: 'cursor-not-allowed text-[color:var(--select-item-disabled-text)]',
}
function itemState(index: number): ItemState {
  if (props.options[index].disabled)
    return 'disabled'
  return index === activeIndex.value
    ? 'active'
    : 'idle'
}

// Ícones de 20 px com traço de 1,25 px no Figma: 1,25 × 24/20 = 1,5 na grade do Lucide.
// O chevron tem traço de 0,83 px: 1 na grade de 24.
const ICON_SIZE = 20
const ICON_STROKE = 1.5
</script>

<template>
  <div ref="root" v-bind="rootAttrs" class="flex flex-col gap-2 font-exo2">
    <label
      v-if="label"
      :for="controlId"
      class="text-base font-medium leading-normal"
      :class="disabled ? disabledText : 'text-[color:var(--input-label)]'"
    >{{ label }}</label>

    <div class="relative">
      <div
        class="flex h-11 items-center gap-2.5 rounded-[14px] border border-solid px-4 transition-colors"
        :class="[disabled ? boxDisabledClasses : boxClasses[currentStatus], disabled ? '' : 'cursor-pointer']"
        data-testid="m-select-box"
        @click="onBoxClick"
      >
        <span
          v-if="icon"
          class="inline-flex size-5 shrink-0 items-center justify-center"
          :class="disabled ? disabledText : iconClasses[currentStatus]"
          data-testid="m-select-icon"
        >
          <component :is="icon" :size="ICON_SIZE" :stroke-width="ICON_STROKE" aria-hidden="true" />
        </span>

        <input
          v-if="searchable"
          v-bind="controlAttrs"
          :id="controlId"
          ref="control"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          :aria-expanded="open ? 'true' : 'false'"
          :aria-controls="listboxId"
          :aria-activedescendant="activeDescendant"
          :aria-invalid="currentStatus === 'error' || undefined"
          :aria-describedby="describedBy"
          :value="inputValue"
          :placeholder="inputPlaceholder"
          :disabled="disabled"
          :class="[controlClasses, disabled ? disabledText : 'text-[color:var(--input-text)]']"
          class="placeholder:text-[color:var(--input-placeholder)] disabled:placeholder:text-[color:var(--input-disabled-text)]"
          @input="onInput"
          @keydown="onKeydown"
        >

        <button
          v-else
          v-bind="controlAttrs"
          :id="controlId"
          ref="control"
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          :aria-expanded="open ? 'true' : 'false'"
          :aria-controls="listboxId"
          :aria-activedescendant="activeDescendant"
          :aria-invalid="currentStatus === 'error' || undefined"
          :aria-describedby="describedBy"
          :disabled="disabled"
          :class="controlClasses"
          @keydown="onKeydown"
          @keyup.space.prevent
        >
          <span
            class="block truncate"
            :class="disabled ? disabledText : selectedOption ? 'text-[color:var(--input-text)]' : 'text-[color:var(--input-placeholder)]'"
            data-testid="m-select-value"
          >{{ selectedLabel || placeholder }}</span>
        </button>

        <span
          ref="chevron"
          class="inline-flex size-5 shrink-0 items-center justify-center transition-transform"
          :class="[disabled ? disabledText : 'text-[color:var(--select-chevron)]', open ? 'rotate-180' : '']"
          data-testid="m-select-chevron"
        >
          <!-- ChevronDown do Lucide (ISC), inline para o pacote não depender do Lucide. -->
          <svg
            :width="ICON_SIZE"
            :height="ICON_SIZE"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </div>

      <!-- Altura máxima de 6 itens: 6 × 48 + 5 × 2 (gap) + 8 (padding) + 2 (borda) = 308. -->
      <ul
        v-if="showList"
        :id="listboxId"
        ref="listbox"
        role="listbox"
        :aria-labelledby="label ? undefined : controlId"
        class="absolute left-0 right-0 top-full z-50 mt-2 flex max-h-[308px] flex-col gap-0.5 overflow-y-auto rounded-2xl border border-solid border-[color:var(--select-menu-border)] bg-[var(--select-menu-bg)] p-1 [box-shadow:var(--select-menu-shadow)]"
        @mousedown.prevent
        @scroll="onScroll"
      >
        <li
          v-for="(option, index) in options"
          :id="optionId(index)"
          :key="option.value"
          role="option"
          :aria-selected="option.value === model ? 'true' : 'false'"
          :aria-disabled="option.disabled ? 'true' : undefined"
          class="flex h-12 shrink-0 items-center gap-2 rounded-md pl-2 pr-6 text-base leading-[1.25]"
          :class="[itemClasses[itemState(index)], option.value === model ? 'font-medium' : '']"
          data-testid="m-select-option"
          @mouseenter="option.disabled || (activeIndex = index)"
          @click="choose(index)"
        >
          <span
            v-if="option.icon"
            class="inline-flex size-5 shrink-0 items-center justify-center"
            :class="option.disabled ? 'text-[color:var(--select-item-disabled-text)]' : 'text-[color:var(--select-item-icon)]'"
          >
            <component :is="option.icon" :size="ICON_SIZE" :stroke-width="ICON_STROKE" aria-hidden="true" />
          </span>
          <span class="min-w-0 flex-1 truncate">{{ option.label }}</span>
        </li>

        <li
          v-if="loading"
          role="option"
          aria-disabled="true"
          aria-selected="false"
          class="flex h-12 shrink-0 items-center pl-2 pr-6 text-base leading-[1.25] text-[color:var(--input-placeholder)]"
          data-testid="m-select-loading"
        >
          {{ loadingText }}
        </li>

        <li
          v-else-if="showEmpty"
          role="option"
          aria-disabled="true"
          aria-selected="false"
          class="flex h-12 shrink-0 items-center pl-2 pr-6 text-base leading-[1.25] text-[color:var(--input-placeholder)]"
          data-testid="m-select-empty"
        >
          {{ noResultsText }}
        </li>
      </ul>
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
