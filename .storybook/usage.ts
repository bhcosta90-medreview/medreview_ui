/**
 * Snippets de "como usar" dos componentes. Usado em dois lugares:
 * - nas stories, como `parameters.docs.source` (o "Show code" da Docs);
 * - no painel "Como usar" do manager (`.storybook/manager.ts`), via `parameters.usage`.
 *
 * Não importe Vue nem Lucide aqui: este arquivo também roda no manager (React).
 */

export const USAGE_PARAM = 'usage'
export const NO_ICON = '(nenhum)'

/** Componente cujo snippet é gerado a partir dos args (`parameters.usage.fromArgs`). */
export type UsageComponent = 'button' | 'input' | 'checkbox' | 'select' | 'text'

/** `parameters.usage` de uma story. */
export interface UsageParameter {
  /** Snippet fixo. */
  code?: string
  /**
   * Gera o snippet a partir dos args atuais (story controlada pelos Controls).
   * `true` vale como `'button'`.
   */
  fromArgs?: boolean | UsageComponent
}

/**
 * Monta um SFC com os imports do pacote (detectados no template: `<MButton`,
 * `<MInput`…), do Lucide e do `ref`, quando `setup` usa.
 */
export function sfc(lucide: string[], template: string, setup: string[] = []): string {
  const components = [
    ...new Set([
      ...template.matchAll(/<(M[A-Z]\w*)/g),
    ].map(m => m[1])),
  ].sort()
  const imports: string[] = []
  if (setup.some(line => line.includes('ref(')))
    imports.push(`import { ref } from 'vue'`)
  if (components.length)
    imports.push(`import { ${components.join(', ')} } from '@bhcosta90-medreview/membros-ui-web'`)
  if (lucide.length) {
    imports.push(`import { ${[
      ...new Set(lucide),
    ].sort().join(', ')} } from 'lucide-vue-next'`)
  }
  const script = [
    ...imports,
    ...(setup.length
      ? ['', ...setup]
      : []),
  ].join('\n')
  const body = template.trim().split('\n').map(l => `  ${l}`).join('\n')
  return `<script setup lang="ts">\n${script}\n</script>\n\n<template>\n${body}\n</template>`
}

/** Escapa aspas para valores de atributo no snippet. */
const attr = (value: string): string => value.replace(/"/g, '&quot;')

function stringIcon(value: unknown): string | undefined {
  return typeof value === 'string' && value !== NO_ICON
    ? value
    : undefined
}

/**
 * Gera `<MButton …>` a partir dos args (só o que difere do padrão).
 * `iconName` traduz o valor do arg de ícone em nome: no manager os args chegam
 * como o nome escolhido no select; no preview, já mapeados para o componente.
 */
export function buttonUsageFromArgs(
  args: Record<string, unknown>,
  iconName: (value: unknown) => string | undefined = stringIcon,
): string {
  const attrs: string[] = []
  if (args.kind && args.kind !== 'primary')
    attrs.push(`kind="${args.kind}"`)
  if (args.color && args.color !== 'primary')
    attrs.push(`color="${args.color}"`)
  if (args.size && args.size !== 'md')
    attrs.push(`size="${args.size}"`)
  const icon = iconName(args.icon)
  const iconRight = args.iconOnly
    ? undefined
    : iconName(args.iconRight)
  if (icon)
    attrs.push(`:icon="${icon}"`)
  if (iconRight)
    attrs.push(`:icon-right="${iconRight}"`)
  for (const flag of ['disabled', 'loading', 'block'] as const) {
    if (args[flag])
      attrs.push(flag)
  }
  if (typeof args.to === 'string' && args.to)
    attrs.push(`to="${args.to}"`)
  else if (typeof args.href === 'string' && args.href)
    attrs.push(`href="${args.href}"`)
  else if (args.type && args.type !== 'button')
    attrs.push(`type="${args.type}"`)
  attrs.push('@click="onClick"')
  const open = `<MButton ${attrs.join(' ')}`
  const tag = args.iconOnly
    ? `${open} icon-only aria-label="Descreva a ação" />`
    : `${open}>\n  Button\n</MButton>`
  return sfc([icon, iconRight].filter((n): n is string => !!n), tag)
}

/** Gera `<MInput …>` a partir dos args (só o que difere do padrão). */
export function inputUsageFromArgs(
  args: Record<string, unknown>,
  iconName: (value: unknown) => string | undefined = stringIcon,
): string {
  const attrs: string[] = ['v-model="valor"']
  const type = typeof args.type === 'string'
    ? args.type
    : 'text'
  if (type !== 'text')
    attrs.push(`type="${type}"`)
  for (const [prop, name] of [
    ['label', 'label'],
    ['placeholder', 'placeholder'],
    ['helperText', 'helper-text'],
    ['error', 'error'],
  ] as const) {
    if (typeof args[prop] === 'string' && args[prop])
      attrs.push(`${name}="${attr(args[prop] as string)}"`)
  }
  if (args.status && args.status !== 'default' && !args.error)
    attrs.push(`status="${args.status}"`)
  if (args.disabled)
    attrs.push('disabled')
  const icon = type === 'password'
    ? undefined
    : iconName(args.icon)
  if (icon)
    attrs.push(`:icon="${icon}"`)
  if (type === 'password') {
    if (args.passwordToggle === 'text')
      attrs.push('password-toggle="text"')
    if (typeof args.showLabel === 'string' && args.showLabel && args.showLabel !== 'Mostrar')
      attrs.push(`show-label="${attr(args.showLabel)}"`)
    if (typeof args.hideLabel === 'string' && args.hideLabel && args.hideLabel !== 'Esconder')
      attrs.push(`hide-label="${attr(args.hideLabel)}"`)
  }
  if (!args.label)
    attrs.push('aria-label="Descreva o campo"')
  return sfc(icon
    ? [icon]
    : [], `<MInput ${attrs.join(' ')} />`, [`const valor = ref('')`])
}

/** Gera `<MCheckbox …>` a partir dos args (só o que difere do padrão). */
export function checkboxUsageFromArgs(args: Record<string, unknown>): string {
  const attrs: string[] = ['v-model="marcado"']
  const setup = ['const marcado = ref(false)']
  if (args.indeterminate) {
    attrs.push('v-model:indeterminate="parcial"')
    setup.push('const parcial = ref(true)')
  }
  if (typeof args.label === 'string' && args.label)
    attrs.push(`label="${attr(args.label)}"`)
  else
    attrs.push('aria-label="Descreva a opção"')
  if (args.disabled)
    attrs.push('disabled')
  return sfc([], `<MCheckbox ${attrs.join(' ')} />`, setup)
}

/** Gera `<MSelect …>` a partir dos args (só o que difere do padrão). */
export function selectUsageFromArgs(
  args: Record<string, unknown>,
  iconName: (value: unknown) => string | undefined = stringIcon,
): string {
  const attrs: string[] = ['v-model="perfil"', ':options="opcoes"']
  for (const [prop, name] of [
    ['label', 'label'],
    ['placeholder', 'placeholder'],
    ['helperText', 'helper-text'],
    ['error', 'error'],
  ] as const) {
    if (typeof args[prop] === 'string' && args[prop])
      attrs.push(`${name}="${attr(args[prop] as string)}"`)
  }
  if (args.status && args.status !== 'default' && !args.error)
    attrs.push(`status="${args.status}"`)
  if (args.disabled)
    attrs.push('disabled')
  const icon = iconName(args.icon)
  if (icon)
    attrs.push(`:icon="${icon}"`)
  if (!args.label)
    attrs.push('aria-label="Descreva o campo"')
  return sfc(icon
    ? [icon]
    : [], `<MSelect ${attrs.join(' ')} />`, [
    `const perfil = ref<string | null>(null)`,
    `const opcoes = [`,
    `  { value: 'estudante', label: 'Estudante' },`,
    `  { value: 'residente', label: 'Residente' },`,
    `  { value: 'especialista', label: 'Médico especialista' },`,
    `]`,
  ])
}

/** Gera `<MText …>` a partir dos args (só o que difere do padrão). */
export function textUsageFromArgs(args: Record<string, unknown>): string {
  const attrs: string[] = []
  if (typeof args.variant === 'string' && args.variant && args.variant !== 'body-2')
    attrs.push(`variant="${args.variant}"`)
  if (typeof args.as === 'string' && args.as)
    attrs.push(`as="${attr(args.as)}"`)
  const text = typeof args.text === 'string' && args.text
    ? args.text
    : 'Texto'
  const open = attrs.length
    ? `<MText ${attrs.join(' ')}>`
    : '<MText>'
  return sfc([], `${open}\n  ${text}\n</MText>`)
}

/** Gerador do snippet por componente (painel "Como usar"). */
export function usageFromArgs(component: boolean | UsageComponent, args: Record<string, unknown>): string {
  if (component === 'input')
    return inputUsageFromArgs(args)
  if (component === 'checkbox')
    return checkboxUsageFromArgs(args)
  if (component === 'select')
    return selectUsageFromArgs(args)
  if (component === 'text')
    return textUsageFromArgs(args)
  return buttonUsageFromArgs(args)
}
