import type { Meta, StoryObj } from '@storybook/vue3'
import { ref } from 'vue'
import { checkboxUsageFromArgs, sfc, USAGE_PARAM } from '../../../.storybook/usage'
import MCheckbox from './MCheckbox.vue'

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
  title: 'Componentes/Forms/Checkbox',
  component: MCheckbox,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Checkbox do design system. Referência: Figma, página "-- Checkbox". É um `<input type="checkbox">` nativo sob a caixa desenhada: teclado, clique no texto e envio de formulário funcionam como no HTML. `indeterminate` (o "Style 2" do Figma) é o estado parcialmente marcado; ao ser clicado, o checkbox fica marcado. Para listas em vários níveis, use o `MCheckboxTree`.',
      },
    },
  },
  argTypes: {
    modelValue: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    id: { control: 'text' },
    value: { control: 'text' },
  },
  args: {
    label: 'Continuar conectado',
    disabled: false,
    modelValue: false,
    indeterminate: false,
  },
  render: args => ({
    components: { MCheckbox },
    setup: () => {
      // Cópia local: o clique altera o estado sem depender dos Controls.
      const marcado = ref(!!args.modelValue)
      const parcial = ref(!!args.indeterminate)
      return { args, marcado, parcial }
    },
    template: '<MCheckbox v-bind="args" v-model="marcado" v-model:indeterminate="parcial" />',
  }),
} satisfies Meta<typeof MCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  parameters: {
    docs: {
      source: {
        transform: (_code: string, ctx: { args: Record<string, unknown> }) => checkboxUsageFromArgs(ctx.args),
      },
    },
    [USAGE_PARAM]: { fromArgs: 'checkbox' },
  },
}

export const Estados: Story = {
  parameters: code(sfc([], `
<MCheckbox v-model="aceito" label="Desmarcado / marcado" />
<MCheckbox v-model="todos" v-model:indeterminate="parcial" label="Parcialmente marcado" />
<MCheckbox v-model="aceito" label="Desabilitado" disabled />
<MCheckbox v-model="aceito" aria-label="Sem texto" />`, [`const aceito = ref(false)`, `const todos = ref(false)`, `const parcial = ref(true)`])),
  render: () => ({
    components: { MCheckbox },
    template: `
      <div class="flex flex-col gap-6">
        <p class="text-sm opacity-70">Passe o mouse para ver o hover; use Tab para ver o anel de foco.</p>
        <div class="grid w-fit grid-cols-3 gap-x-10 gap-y-4">
          <span class="text-sm opacity-70">Desmarcado</span>
          <span class="text-sm opacity-70">Marcado</span>
          <span class="text-sm opacity-70">Parcial</span>
          <MCheckbox label="Checkbox Text" />
          <MCheckbox label="Checkbox Text" :model-value="true" />
          <MCheckbox label="Checkbox Text" indeterminate />
          <MCheckbox label="Checkbox Text" disabled />
          <MCheckbox label="Checkbox Text" :model-value="true" disabled />
          <MCheckbox label="Checkbox Text" indeterminate disabled />
          <MCheckbox aria-label="Sem texto" />
          <MCheckbox aria-label="Sem texto, marcado" :model-value="true" />
          <MCheckbox aria-label="Sem texto, parcial" indeterminate />
        </div>
      </div>`,
  }),
}
