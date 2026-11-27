import type { Meta, StoryObj } from '@storybook/vue3'
import type { TextProps } from './types'
import { sfc, textUsageFromArgs, USAGE_PARAM } from '../../../.storybook/usage'
import { textTags, textVariants, typography } from '../../tokens/typography'
import MText from './MText.vue'

// Snippet de uso: vai para o "Show code" da Docs e para o painel "Como usar".
function code(value: string) {
  return {
    docs: {
      source: { code: value },
    },
    [USAGE_PARAM]: { code: value },
  }
}

// `text` é só da story (o conteúdo do slot), editável nos Controls.
type StoryArgs = TextProps & { text?: string }

const meta = {
  title: 'Componentes/Typography/Text',
  component: MText,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Texto na escala tipográfica do Figma (página "📖 Tipografia"): Exo 2 em Display, Title e Body, e Orbitron como tipografia secundária. Cada `variant` escolhe a tag semântica (Display → `h1`; Title 1/2/3 → `h2`/`h3`/`h4`; demais → `p`), que `as` troca sem mudar o visual. O texto não tem cor própria: herda a de onde estiver. As mesmas classes (`text-ds-display-1`…) vêm no preset do Tailwind e podem ir direto em qualquer elemento. **Fora do Figma**: a altura de linha de Display e Title usa os valores em rem mostrados ao lado de cada exemplo (o estilo diz 100%). O app precisa carregar as fontes Exo 2 (400 a 700) e Orbitron (600 e 700).',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [...textVariants],
    },
    as: { control: 'text' },
    text: { control: 'text' },
  },
  args: {
    variant: 'body-2',
    text: 'The quick brown fox jumps over the lazy dog',
  },
  render: args => ({
    components: { MText },
    setup: () => ({ args }),
    template: '<MText :variant="args.variant" :as="args.as || undefined">{{ args.text }}</MText>',
  }),
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  parameters: {
    docs: {
      source: {
        transform: (_code: string, ctx: { args: Record<string, unknown> }) => textUsageFromArgs(ctx.args),
      },
    },
    [USAGE_PARAM]: { fromArgs: 'text' },
  },
}

// Valores de cada estilo, em px, para comparar com o Figma.
function px(value: string): string {
  if (value.endsWith('rem'))
    return `${Number.parseFloat(value) * 16}`
  return value
}
const escala = textVariants.map(variant => ({
  variant,
  tag: textTags[variant],
  info: `${typography[variant].fontFamily.split(',')[0].replace(/"/g, '')} ${typography[variant].fontWeight} · ${px(typography[variant].fontSize)}/${px(typography[variant].lineHeight)}`,
}))

export const Escala: Story = {
  render: () => ({
    components: { MText },
    setup: () => ({ escala }),
    template: `
<div class="flex flex-col gap-6">
  <div v-for="item in escala" :key="item.variant" class="flex flex-col gap-1">
    <span class="text-ds-helper opacity-60">{{ item.variant }} · &lt;{{ item.tag }}&gt; · {{ item.info }}</span>
    <MText :variant="item.variant">The quick brown fox jumps over the lazy dog</MText>
  </div>
</div>`,
  }),
  parameters: code(sfc([], `
<MText variant="display-1">Bem-vindo de volta</MText>
<MText variant="title-2">Próximas aulas</MText>
<MText>Texto corrido no tamanho padrão (body-2).</MText>
<MText variant="helper">Texto de apoio</MText>
<MText variant="secondary-1">MEDREVIEW</MText>`)),
}

export const TrocandoATag: Story = {
  name: 'Trocando a tag',
  render: () => ({
    components: { MText },
    template: `
<div class="flex flex-col gap-4">
  <MText variant="display-2" as="h2">Título com visual de Display em um h2</MText>
  <MText variant="title-1" as="span">Visual de Title 1 num span</MText>
</div>`,
  }),
  parameters: code(sfc([], `
<!-- Mantém a hierarquia de títulos da página sem mudar o visual -->
<MText variant="display-2" as="h2">Título com visual de Display em um h2</MText>
<MText variant="title-1" as="span">Visual de Title 1 num span</MText>`)),
}

export const ClassesDoPreset: Story = {
  name: 'Classes do preset',
  render: () => ({
    template: `
<div class="flex flex-col gap-4">
  <div class="text-ds-title-1">Classe text-ds-title-1 num div</div>
  <label class="text-ds-body-3">Classe text-ds-body-3 num label</label>
  <span class="text-ds-secondary-2 text-ds-primary">text-ds-secondary-2 com a cor da marca</span>
</div>`,
  }),
  parameters: code(sfc([], `
<!-- Sem o MText: a classe leva fonte, tamanho, peso e altura de linha -->
<div class="text-ds-title-1">Classe text-ds-title-1 num div</div>
<label class="text-ds-body-3">Classe text-ds-body-3 num label</label>
<!-- Cor à parte, com as classes de cor do preset -->
<span class="text-ds-secondary-2 text-ds-primary">text-ds-secondary-2 com a cor da marca</span>`)),
}
