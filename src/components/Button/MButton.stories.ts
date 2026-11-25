import type { Meta, StoryObj } from '@storybook/vue3'
import type { Component } from 'vue'
import { fn } from '@storybook/test'
import { ArrowRight, ExternalLink, icons as lucideIcons, Plus } from 'lucide-vue-next'
import { markRaw } from 'vue'
import { buttonUsageFromArgs, NO_ICON, sfc, USAGE_PARAM } from '../../../.storybook/usage'
import MButton from './MButton.vue'

// Ícones Lucide (o "Gaming/plus" do Figma é o Plus do Lucide).
const icons = {
  Plus: markRaw(Plus),
  ArrowRight: markRaw(ArrowRight),
}

// Controle de ícone nos Controls/Docs: um select com todos os ícones do Lucide,
// mapeado nome → componente. markRaw evita que o Vue torne o componente reativo.
const NONE = NO_ICON
const iconMapping: Record<string, Component | undefined> = { [NONE]: undefined }
for (const [name, component] of Object.entries(lucideIcons))
  iconMapping[name] = markRaw(component)
const iconControl = {
  control: { type: 'select' as const },
  options: Object.keys(iconMapping),
  mapping: iconMapping,
  description: 'Ícone Lucide (nome do componente, ex.: Plus, Trash2, ArrowRight).',
  table: {
    type: { summary: 'Component (Lucide)' },
  },
}

function iconName(value: unknown): string | undefined {
  if (!value || value === NONE)
    return undefined
  if (typeof value === 'string')
    return value
  return Object.keys(iconMapping).find(name => iconMapping[name] === value)
}

// Snippet de uso: vai para o "Show code" da Docs e para o painel "Como usar".
function code(value: string) {
  return {
    docs: {
      source: { code: value },
    },
    [USAGE_PARAM]: { code: value },
  }
}

const kinds = ['primary', 'secondary', 'tertiary'] as const
const colors = ['primary', 'vibrant', 'tertiary'] as const
const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const
// gradient fica fora das grades kind × color: ignora `color`.
const allKinds = [...kinds, 'gradient'] as const

const meta = {
  title: 'Componentes/Forms/Button',
  component: MButton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Botão do design system. Referência: Figma, página "-- Buttons". `kind` é o estilo (preenchido, contorno, texto) e `color` é a cor (marca, destaque, neutro). `kind="gradient"` (fora do Figma) preenche com o gradiente da marca e ignora `color`. `size` segue a escala do Figma ("Tamanhos de botão"): xs 36, sm 40, md 44 (padrão), lg 48 e xl 56 px. O ícone acompanha o tamanho: xs 16, sm 20, md a xl 24 px, com o traço do Figma.',
      },
    },
  },
  argTypes: {
    kind: { control: 'inline-radio', options: allKinds },
    color: { control: 'inline-radio', options: colors },
    size: { control: 'inline-radio', options: sizes, description: 'Altura / texto / padding horizontal (Figma): xs 36/14/12, sm 40/14/14, md 44/16/16 (padrão), lg 48/16/20, xl 56/16/24. Ícone: xs 16, sm 20, md-xl 24 px.' },
    type: {
      control: 'inline-radio',
      options: ['button', 'submit', 'reset'],
    },
    icon: iconControl,
    iconRight: iconControl,
    href: { control: 'text', description: 'Vira `<a href>`.' },
    to: { control: 'text', description: 'Rota interna: usa NuxtLink/RouterLink do app.' },
    as: { control: false },
  },
  args: {
    kind: 'primary',
    color: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    block: false,
    iconOnly: false,
    icon: NONE as unknown as Component,
    iconRight: NONE as unknown as Component,
    onClick: fn(),
  },
  render: args => ({
    components: { MButton },
    setup: () => ({ args }),
    template: '<MButton v-bind="args">Button</MButton>',
  }),
} satisfies Meta<typeof MButton>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  parameters: {
    docs: {
      source: {
        // Acompanha os controles: troque kind/color/ícone e o código muda junto.
        transform: (_code: string, ctx: { args: Record<string, unknown> }) => buttonUsageFromArgs(ctx.args, iconName),
      },
    },
    [USAGE_PARAM]: { fromArgs: true },
  },
}

export const KindsECores: Story = {
  parameters: code(sfc([], `
<!-- kind: primary (preenchido) | secondary (contorno) | tertiary (só texto) -->
<!-- color: primary (marca) | vibrant (destaque) | tertiary (neutro) -->
<MButton>Salvar</MButton>
<MButton kind="secondary">Ver detalhes</MButton>
<MButton kind="tertiary">Pular</MButton>
<MButton color="vibrant">Começar agora</MButton>
<MButton kind="secondary" color="tertiary">Cancelar</MButton>`)),
  name: 'Kinds × Cores',
  render: args => ({
    components: { MButton },
    setup: () => ({ args, kinds, colors }),
    template: `
      <div class="grid w-fit grid-cols-[auto_repeat(3,auto)] items-center gap-x-6 gap-y-4">
        <span />
        <span v-for="c in colors" :key="c" class="text-sm opacity-70">color: {{ c }}</span>
        <template v-for="k in kinds" :key="k">
          <span class="text-sm opacity-70">kind: {{ k }}</span>
          <MButton v-for="c in colors" :key="c" v-bind="args" :kind="k" :color="c">Button</MButton>
        </template>
      </div>`,
  }),
}

export const Estados: Story = {
  parameters: code(sfc([], `
<MButton disabled>Salvar</MButton>
<MButton :loading="salvando" @click="salvar">Salvar</MButton>`)),
  render: args => ({
    components: { MButton },
    setup: () => ({ args, kinds, colors }),
    template: `
      <div class="flex flex-col gap-8">
        <p class="text-sm opacity-70">Passe o mouse e clique para ver hover e pressed.</p>
        <div v-for="c in colors" :key="c" class="grid w-fit grid-cols-[auto_repeat(3,auto)] items-center gap-x-6 gap-y-4">
          <span class="text-sm font-semibold">color: {{ c }}</span>
          <span class="text-sm opacity-70">Normal</span>
          <span class="text-sm opacity-70">Desabilitado</span>
          <span class="text-sm opacity-70">Carregando</span>
          <template v-for="k in kinds" :key="k">
            <span class="text-sm opacity-70">kind: {{ k }}</span>
            <MButton v-bind="args" :kind="k" :color="c">Button</MButton>
            <MButton v-bind="args" :kind="k" :color="c" disabled>Button</MButton>
            <MButton v-bind="args" :kind="k" :color="c" loading>Button</MButton>
          </template>
        </div>
      </div>`,
  }),
}

export const Tamanhos: Story = {
  parameters: code(sfc(['Plus'], `
<!-- size: xs (36 px) | sm (40) | md (44, padrão) | lg (48) | xl (56) -->
<MButton size="sm">Cancelar</MButton>
<MButton>Salvar</MButton>
<MButton size="lg">Atualizar informações</MButton>
<MButton :icon="Plus" size="lg" icon-only aria-label="Adicionar" />`)),
  render: args => ({
    components: { MButton },
    setup: () => ({ args, icons, sizes }),
    template: `
      <div class="grid w-fit grid-cols-[auto_repeat(3,auto)] items-center gap-x-6 gap-y-4">
        <template v-for="s in sizes" :key="s">
          <span class="text-sm opacity-70">size: {{ s }}</span>
          <MButton v-bind="args" :size="s">Button</MButton>
          <MButton v-bind="args" :size="s" :icon="icons.Plus">Adicionar</MButton>
          <MButton v-bind="args" :size="s" :icon="icons.Plus" icon-only aria-label="Adicionar" />
        </template>
      </div>`,
  }),
}

export const ComIcones: Story = {
  name: 'Com ícones',
  render: args => ({
    components: { MButton },
    setup: () => ({ args, icons }),
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <MButton v-bind="args" :icon="icons.Plus">Adicionar</MButton>
        <MButton v-bind="args" :icon-right="icons.ArrowRight">Próximo</MButton>
        <MButton v-bind="args" :icon="icons.Plus" :icon-right="icons.ArrowRight">Ambos</MButton>
      </div>`,
  }),
  parameters: code(sfc(['ArrowRight', 'Plus'], `
<MButton :icon="Plus">Adicionar</MButton>
<MButton :icon-right="ArrowRight">Próximo</MButton>
<MButton :icon="Plus" :icon-right="ArrowRight">Ambos</MButton>`)),
}

export const SoIcone: Story = {
  parameters: code(sfc(['Plus', 'Trash2'], `
<!-- aria-label é obrigatório: é o nome do botão para leitores de tela -->
<MButton :icon="Plus" icon-only aria-label="Adicionar" />
<MButton :icon="Trash2" icon-only kind="tertiary" color="tertiary" aria-label="Excluir" />`)),
  name: 'Só ícone',
  args: { iconOnly: true },
  render: args => ({
    components: { MButton },
    setup: () => ({ args, icons, kinds, colors }),
    template: `
      <div class="grid w-fit grid-cols-3 gap-4">
        <template v-for="k in kinds" :key="k">
          <MButton v-for="c in colors" :key="c" v-bind="args" :kind="k" :color="c" :icon="icons.Plus" aria-label="Adicionar" />
        </template>
      </div>`,
  }),
}

export const Link: Story = {
  parameters: code(sfc(['ExternalLink'], `
<!-- Link externo -->
<MButton href="https://grupomedreview.com.br/" target="_blank" rel="noopener" kind="secondary" :icon-right="ExternalLink">
  Site da MedReview
</MButton>

<!-- Link desabilitado: vira <a> sem href, com aria-disabled -->
<MButton to="/cursos" disabled>Indisponível</MButton>`)),
  render: args => ({
    components: { MButton },
    setup: () => ({
      args,
      external: markRaw(ExternalLink),
    }),
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <MButton v-bind="args" href="https://grupomedreview.com.br/" target="_blank" rel="noopener" kind="secondary" :icon-right="external">Site da MedReview</MButton>
        <MButton v-bind="args" to="/cursos" disabled>Indisponível</MButton>
      </div>`,
  }),
}

export const Gradiente: Story = {
  parameters: code(sfc(['ArrowRight'], `
<!-- Fora do Figma: gradiente da marca (botão "Entrar" do login). Ignora color. -->
<MButton kind="gradient" block>Entrar</MButton>
<MButton kind="gradient" :icon-right="ArrowRight">Continuar</MButton>
<MButton kind="gradient" :loading="entrando">Entrar</MButton>`)),
  args: { kind: 'gradient' },
  render: args => ({
    components: { MButton },
    setup: () => ({ args, icons }),
    template: `
      <div class="flex max-w-md flex-col gap-4">
        <p class="text-sm opacity-70">Passe o mouse e clique para ver hover e pressed.</p>
        <MButton v-bind="args" block>Entrar</MButton>
        <div class="flex flex-wrap items-center gap-3">
          <MButton v-bind="args" :icon-right="icons.ArrowRight">Continuar</MButton>
          <MButton v-bind="args" loading>Entrar</MButton>
          <MButton v-bind="args" disabled>Entrar</MButton>
          <MButton v-bind="args" :icon="icons.Plus" icon-only aria-label="Adicionar" />
        </div>
      </div>`,
  }),
}

export const Bloco: Story = {
  parameters: code(sfc([], `
<MButton block>Ocupa a largura toda</MButton>`)),
  args: { block: true },
  render: args => ({
    components: { MButton },
    setup: () => ({ args }),
    template: '<div class="max-w-md"><MButton v-bind="args">Ocupa a largura toda</MButton></div>',
  }),
}
