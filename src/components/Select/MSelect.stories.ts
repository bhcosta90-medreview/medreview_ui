import type { Meta, StoryObj } from '@storybook/vue3'
import type { Component } from 'vue'
import type { SelectOption } from './types'
import { icons as lucideIcons, MessagesSquare, UserRoundSearch } from 'lucide-vue-next'
import { markRaw, ref } from 'vue'
import { NO_ICON, selectUsageFromArgs, sfc, USAGE_PARAM } from '../../../.storybook/usage'
import MSelect from './MSelect.vue'

const NONE = NO_ICON
const iconMapping: Record<string, Component | undefined> = { [NONE]: undefined }
for (const [name, component] of Object.entries(lucideIcons))
  iconMapping[name] = markRaw(component)

function iconName(value: unknown): string | undefined {
  if (!value || value === NONE)
    return undefined
  if (typeof value === 'string')
    return value
  return Object.keys(iconMapping).find(name => iconMapping[name] === value)
}

function code(value: string) {
  return {
    docs: {
      source: { code: value },
    },
    [USAGE_PARAM]: { code: value },
  }
}

const statuses = ['default', 'error', 'success'] as const

const perfis: SelectOption[] = [
  { value: 'estudante', label: 'Estudante' },
  { value: 'residente', label: 'Residente' },
  { value: 'especialista', label: 'Médico especialista' },
]

const meta = {
  title: 'Componentes/Forms/Select',
  component: MSelect,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Select de escolha única. Referência: Figma, página "-- Dropdown" (o múltiplo com chips ainda não existe aqui). Teclado: Enter/espaço/setas abrem, setas navegam, Home/End, Enter escolhe, Esc/Tab fecham. Com `searchable`, a caixa vira campo de texto ao abrir e o termo sai no evento `search` (o consumidor busca e troca as `options`); `has-more` + `@load-more` carregam mais ao rolar. Busca e erro não estão desenhados no Figma.',
      },
    },
  },
  argTypes: {
    status: { control: 'inline-radio', options: statuses },
    icon: {
      control: { type: 'select' as const },
      options: Object.keys(iconMapping),
      mapping: iconMapping,
      description: 'Ícone Lucide à esquerda (ex.: UserRoundSearch).',
      table: {
        type: { summary: 'Component (Lucide)' },
      },
    },
    modelValue: { control: false },
    options: { control: 'object' },
    id: { control: 'text' },
  },
  args: {
    label: 'Perfil',
    placeholder: 'Selecione',
    helperText: '',
    error: '',
    status: 'default',
    disabled: false,
    options: perfis,
    icon: NONE as unknown as Component,
  },
  render: args => ({
    components: { MSelect },
    setup: () => ({
      args,
      valor: ref<string | number | null>(null),
    }),
    template: '<div class="max-w-sm pb-64"><MSelect v-bind="args" v-model="valor" /></div>',
  }),
} satisfies Meta<typeof MSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  parameters: {
    docs: {
      source: {
        transform: (_code: string, ctx: { args: Record<string, unknown> }) => selectUsageFromArgs(ctx.args, iconName),
      },
    },
    [USAGE_PARAM]: { fromArgs: 'select' },
  },
}

export const Estados: Story = {
  parameters: code(sfc(['UserRoundSearch'], `
<MSelect v-model="perfil" :options="opcoes" label="Perfil" helper-text="Escolha o seu perfil" :icon="UserRoundSearch" />
<MSelect v-model="perfil" :options="opcoes" label="Perfil" error="Campo obrigatório" />
<MSelect v-model="perfil" :options="opcoes" label="Perfil" status="success" />
<MSelect v-model="perfil" :options="opcoes" label="Especialidade" disabled />`, [`const perfil = ref<string | null>(null)`])),
  render: () => ({
    components: { MSelect },
    setup: () => ({
      statuses,
      perfis,
      UserRoundSearch: markRaw(UserRoundSearch),
    }),
    template: `
      <div class="flex flex-col gap-6 pb-64">
        <p class="text-sm opacity-70">Passe o mouse e clique nos campos para ver hover, selecionado e a lista.</p>
        <div class="grid grid-cols-[repeat(2,minmax(0,280px))] gap-x-8 gap-y-6">
          <template v-for="s in statuses" :key="s">
            <MSelect label="Label" placeholder="Example" :options="perfis" :status="s" :helper-text="'Text Helper (' + s + ')'" :icon="UserRoundSearch" />
            <MSelect label="Label" placeholder="Example" :options="perfis" :status="s" :helper-text="'Desabilitado (' + s + ')'" disabled />
          </template>
          <MSelect placeholder="Sem label nem ajuda" :options="perfis" aria-label="Exemplo" />
          <MSelect :options="perfis" model-value="residente" aria-label="Exemplo com valor" />
        </div>
      </div>`,
  }),
}

export const ComIcones: Story = {
  name: 'Itens com ícone',
  parameters: code(sfc(['MessagesSquare'], `
<MSelect v-model="canal" :options="canais" label="Canal" placeholder="Selecione" />`, [
    `const canal = ref<string | null>(null)`,
    `const canais = [`,
    `  { value: 'forum', label: 'Fórum', icon: MessagesSquare },`,
    `  { value: 'chat', label: 'Chat', icon: MessagesSquare, disabled: true },`,
    `]`,
  ])),
  render: () => ({
    components: { MSelect },
    setup: () => {
      const icon = markRaw(MessagesSquare)
      const canais: SelectOption[] = [
        { value: 'forum', label: 'Fórum', icon },
        {
          value: 'chat',
          label: 'Chat (indisponível)',
          icon,
          disabled: true,
        },
        { value: 'email', label: 'E-mail', icon },
      ]
      return {
        canais,
        canal: ref(null),
      }
    },
    template: '<div class="max-w-sm pb-64"><MSelect v-model="canal" :options="canais" label="Canal" placeholder="Selecione" /></div>',
  }),
}

// Busca simulada: 200 instituições "no servidor", páginas de 20 e 500 ms de espera.
const instituicoes = Array.from({ length: 200 }, (_, i) => ({ value: i + 1, label: `Universidade ${String(i + 1).padStart(3, '0')}` }))
const PAGINA = 20

export const ComBusca: Story = {
  name: 'Com busca',
  parameters: code(sfc([], `
<MSelect
  v-model="instituicao"
  :options="opcoes"
  label="Instituição de Ensino"
  placeholder="Digite para buscar"
  searchable
  :loading="carregando"
  :has-more="temMais"
  :error="erro"
  @search="buscar"
  @load-more="carregarMais"
/>`, [
    `const instituicao = ref<number | null>(null)`,
    `const opcoes = ref([])`,
    `const carregando = ref(false)`,
    `const temMais = ref(false)`,
    `const erro = ref('')`,
    `let termo = ''`,
    `let pagina = 1`,
    ``,
    `async function carregar(reset: boolean) {`,
    `  carregando.value = true`,
    `  const { data, hasMore } = await api.instituicoes({ termo, pagina })`,
    `  opcoes.value = reset ? data : [...opcoes.value, ...data]`,
    `  temMais.value = hasMore`,
    `  carregando.value = false`,
    `}`,
    `function buscar(t: string) { termo = t; pagina = 1; carregar(true) }`,
    `function carregarMais() { pagina++; carregar(false) }`,
    `carregar(true)`,
  ])),
  render: () => ({
    components: { MSelect },
    setup: () => {
      const instituicao = ref<number | null>(12)
      const opcoes = ref<SelectOption[]>([])
      const carregando = ref(false)
      const temMais = ref(false)
      let termo = ''
      let pagina = 1

      async function carregar(reset: boolean) {
        carregando.value = true
        await new Promise(resolve => setTimeout(resolve, 500))
        const filtradas = instituicoes.filter(i => i.label.toLowerCase().includes(termo.toLowerCase()))
        const fatia = filtradas.slice((pagina - 1) * PAGINA, pagina * PAGINA)
        opcoes.value = reset
          ? fatia
          : [
              ...opcoes.value,
              ...fatia,
            ]
        temMais.value = pagina * PAGINA < filtradas.length
        carregando.value = false
      }
      const buscar = (t: string) => {
        termo = t
        pagina = 1
        carregar(true)
      }
      const carregarMais = () => {
        pagina++
        carregar(false)
      }
      carregar(true)
      return {
        instituicao,
        opcoes,
        carregando,
        temMais,
        buscar,
        carregarMais,
      }
    },
    template: `
      <div class="flex max-w-sm flex-col gap-2 pb-80">
        <MSelect
          v-model="instituicao"
          :options="opcoes"
          label="Instituição de Ensino"
          placeholder="Digite para buscar"
          searchable
          :loading="carregando"
          :has-more="temMais"
          :error="instituicao ? '' : 'Campo obrigatório'"
          @search="buscar"
          @load-more="carregarMais"
        />
        <p class="text-sm opacity-70">Valor: {{ instituicao }}. Busque "05" ou role até o fim para carregar mais.</p>
      </div>`,
  }),
}
