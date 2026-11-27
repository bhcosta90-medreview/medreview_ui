import type { Meta, StoryObj } from '@storybook/vue3'
import { sfc, USAGE_PARAM } from '../../../.storybook/usage'
import MButton from '../Button/MButton.vue'
import MText from '../Text/MText.vue'
import MCard from './MCard.vue'

// Snippet de uso: vai para o "Show code" da Docs e para o painel "Como usar".
function code(value: string) {
  return {
    docs: {
      source: { code: value },
    },
    [USAGE_PARAM]: { code: value },
  }
}

const meta = {
  title: 'Componentes/Layout/Card',
  component: MCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Card base do design system. Referência: Figma, página "-- Cards" (nó `2026:6`): superfície do tema (`bg-surface-default`), raio 20 e a sombra "Shadows/Cards" só no modo claro; o conteúdo é cortado nas bordas arredondadas. Não tem espaçamento interno nem cor de texto: o espaçamento vem de quem usa (ex.: `class="p-6"`) e o texto herda a cor do tema. `as` troca a tag (`section`, `article`, `li`). O card com hover dos Organismos (`2275:580`) ainda não foi implementado.',
      },
    },
  },
  argTypes: {
    // Tag fixa nas stories (o snippet é fixo); a story "Trocando a tag" mostra o uso.
    as: { control: false },
  },
} satisfies Meta<typeof MCard>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  render: () => ({
    components: { MButton, MCard, MText },
    template: `
<MCard class="flex max-w-sm flex-col gap-4 p-6">
  <MText variant="title-2">Próxima aula</MText>
  <MText variant="body-3">Hepatite crônica · estimado 1h45min</MText>
  <MButton size="sm" class="self-start">Iniciar</MButton>
</MCard>`,
  }),
  parameters: code(sfc([], `
<!-- O espaçamento interno vem de quem usa -->
<MCard class="flex max-w-sm flex-col gap-4 p-6">
  <MText variant="title-2">Próxima aula</MText>
  <MText variant="body-3">Hepatite crônica · estimado 1h45min</MText>
  <MButton size="sm" class="self-start">Iniciar</MButton>
</MCard>`)),
}

export const ConteudoAteABorda: Story = {
  name: 'Conteúdo até a borda',
  render: () => ({
    components: { MCard, MText },
    template: `
<MCard class="max-w-sm">
  <div class="h-28 bg-ds-brand-gradient" />
  <div class="p-6">
    <MText variant="title-3">Faixa encostada nas bordas</MText>
    <MText variant="body-3">O card corta o conteúdo na curva dos cantos.</MText>
  </div>
</MCard>`,
  }),
  parameters: code(sfc([], `
<!-- Sem padding no card: a faixa (ou imagem) encosta nas bordas e segue a curva dos cantos -->
<MCard class="max-w-sm">
  <img src="/capa.jpg" alt="" class="h-28 w-full object-cover">
  <div class="p-6">
    <MText variant="title-3">Título</MText>
    <MText variant="body-3">Descrição</MText>
  </div>
</MCard>`)),
}

export const TrocandoATag: Story = {
  name: 'Trocando a tag',
  render: () => ({
    components: { MCard, MText },
    template: `
<ul class="grid max-w-xl grid-cols-2 gap-4">
  <MCard v-for="n in 2" :key="n" as="li" class="p-6">
    <MText variant="title-3">Item {{ n }}</MText>
  </MCard>
</ul>`,
  }),
  parameters: code(sfc([], `
<!-- Cards como itens de lista -->
<ul class="grid grid-cols-2 gap-4">
  <MCard v-for="curso in cursos" :key="curso.id" as="li" class="p-6">
    <MText variant="title-3">{{ curso.nome }}</MText>
  </MCard>
</ul>`)),
}
