/**
 * Snippets de "como usar" dos componentes. Usado em dois lugares:
 * - nas stories, como `parameters.docs.source` (o "Show code" da Docs);
 * - no painel "Como usar" do manager (`.storybook/manager.ts`), via `parameters.usage`.
 *
 * Não importe Vue nem Lucide aqui: este arquivo também roda no manager (React).
 */

export const USAGE_PARAM = 'usage'
export const NO_ICON = '(nenhum)'

/** `parameters.usage` de uma story. */
export interface UsageParameter {
  /** Snippet fixo. */
  code?: string
  /** Gera o snippet a partir dos args atuais (story controlada pelos Controls). */
  fromArgs?: boolean
}

/** Monta um SFC com os imports do pacote e do Lucide. */
export function sfc(lucide: string[], template: string): string {
  const imports = [`import { MButton } from '@medreview/membros-ui'`]
  if (lucide.length)
    imports.push(`import { ${[...new Set(lucide)].sort().join(', ')} } from 'lucide-vue-next'`)
  const body = template.trim().split('\n').map(l => `  ${l}`).join('\n')
  return `<script setup lang="ts">\n${imports.join('\n')}\n</script>\n\n<template>\n${body}\n</template>`
}

const stringIcon = (value: unknown): string | undefined =>
  typeof value === 'string' && value !== NO_ICON ? value : undefined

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
  const icon = iconName(args.icon)
  const iconRight = args.iconOnly ? undefined : iconName(args.iconRight)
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
