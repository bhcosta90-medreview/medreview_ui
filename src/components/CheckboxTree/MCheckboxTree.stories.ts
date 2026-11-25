import type { Meta, StoryObj } from '@storybook/vue3'
import type { CheckboxTreeItem } from './types'
import { ref } from 'vue'
import { sfc, USAGE_PARAM } from '../../../.storybook/usage'
import MCheckboxTree from './MCheckboxTree.vue'

// Snippet de uso: vai para o "Show code" da Docs e para o painel "Como usar".
function code(value: string) {
  return {
    docs: {
      source: { code: value },
    },
    [USAGE_PARAM]: { code: value },
  }
}

// 4 níveis com o "Todas as áreas": todas → área → especialidade → tema.
const areas: CheckboxTreeItem[] = [
  {
    id: 'clinica',
    label: 'Clínica médica',
    children: [
      {
        id: 'cardio',
        label: 'Cardiologia',
        children: [
          { id: 'ic', label: 'Insuficiência cardíaca' },
          { id: 'arritmias', label: 'Arritmias' },
        ],
      },
      {
        id: 'pneumo',
        label: 'Pneumologia',
        children: [
          { id: 'asma', label: 'Asma' },
          { id: 'dpoc', label: 'DPOC' },
        ],
      },
    ],
  },
  {
    id: 'cirurgia',
    label: 'Cirurgia',
    children: [
      {
        id: 'geral',
        label: 'Cirurgia geral',
        children: [
          { id: 'abdome', label: 'Abdome agudo' },
          { id: 'hernias', label: 'Hérnias' },
        ],
      },
      {
        id: 'trauma',
        label: 'Trauma',
        children: [
          { id: 'atls', label: 'ATLS' },
          { id: 'queimaduras', label: 'Queimaduras' },
        ],
      },
    ],
  },
  {
    id: 'pediatria',
    label: 'Pediatria',
    children: [
      {
        id: 'neo',
        label: 'Neonatologia',
        children: [
          { id: 'reanimacao', label: 'Reanimação neonatal' },
          { id: 'ictericia', label: 'Icterícia neonatal' },
        ],
      },
    ],
  },
]

const usoAreas = `const areas = [
  { id: 'clinica', label: 'Clínica médica', children: [
    { id: 'cardio', label: 'Cardiologia', children: [
      { id: 'ic', label: 'Insuficiência cardíaca' },
      { id: 'arritmias', label: 'Arritmias' },
    ] },
  ] },
]`

const meta = {
  title: 'Componentes/Forms/CheckboxTree',
  component: MCheckboxTree,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Árvore de checkboxes (ex.: filtro área → especialidade → tema), montada com o `MCheckbox`. **Fora do Figma.** `items` descreve a estrutura (id, label, children, em quantos níveis precisar) e não é alterado; o `v-model` é a lista de ids das **folhas** marcadas, e os níveis acima são derivados: todas as folhas marcadas = marcado, algumas = parcial. Marcar um nível marca tudo abaixo dele. `all-label` adiciona um checkbox de topo que marca tudo.',
      },
    },
  },
  argTypes: {
    items: { control: false },
    modelValue: { control: false },
  },
  args: {
    items: areas,
    allLabel: 'Todas as áreas',
    disabled: false,
  },
  render: args => ({
    components: { MCheckboxTree },
    setup: () => ({
      args,
      selecionados: ref<string[]>([
        'ic',
        'arritmias',
        'asma',
        'reanimacao',
        'ictericia',
      ]),
    }),
    template: `
      <div class="flex flex-col gap-6">
        <MCheckboxTree v-bind="args" v-model="selecionados" />
        <p class="text-sm opacity-70">v-model: {{ JSON.stringify(selecionados) }}</p>
      </div>`,
  }),
} satisfies Meta<typeof MCheckboxTree>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  parameters: code(sfc([], `
<!-- v-model = ids das folhas marcadas (ex.: os temas) -->
<MCheckboxTree v-model="selecionados" :items="areas" all-label="Todas as áreas" />`, [
    `const selecionados = ref<string[]>(['ic'])`,
    usoAreas,
  ])),
}

export const SemTodos: Story = {
  name: 'Sem "todas"',
  args: { allLabel: undefined },
  parameters: code(sfc([], `
<MCheckboxTree v-model="selecionados" :items="areas" />`, [`const selecionados = ref<string[]>([])`, usoAreas])),
}

export const Desabilitado: Story = {
  args: { disabled: true },
  parameters: code(sfc([], `
<MCheckboxTree v-model="selecionados" :items="areas" all-label="Todas as áreas" disabled />`, [`const selecionados = ref<string[]>([])`, usoAreas])),
}
