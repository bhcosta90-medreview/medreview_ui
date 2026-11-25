import type { Meta, StoryObj } from '@storybook/vue3'
import type { Component } from 'vue'
import { icons as lucideIcons, Mail, Search } from 'lucide-vue-next'
import { markRaw, ref } from 'vue'
import { inputUsageFromArgs, NO_ICON, sfc, USAGE_PARAM } from '../../../.storybook/usage'
import MButton from '../Button/MButton.vue'
import MCheckbox from '../Checkbox/MCheckbox.vue'
import MLink from '../Link/MLink.vue'
import MInput from './MInput.vue'

// Controle de ícone: select com todos os ícones do Lucide, nome → componente.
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

// Snippet de uso: vai para o "Show code" da Docs e para o painel "Como usar".
function code(value: string) {
  return {
    docs: {
      source: { code: value },
    },
    [USAGE_PARAM]: { code: value },
  }
}

const statuses = ['default', 'error', 'success'] as const

const meta = {
  title: 'Componentes/Forms/Input',
  component: MInput,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Campo de texto do design system. Referência: Figma, página "-- TextField". Com `type="password"`, ganha o botão de mostrar/ocultar (`password-toggle="icon"` = olho, `"text"` = "Mostrar"/"Esconder"). `error="mensagem"` pinta o campo de erro e mostra a mensagem abaixo. Atributos nativos (`name`, `autocomplete`, `required`…) vão para o `<input>`.',
      },
    },
  },
  argTypes: {
    type: {
      control: 'inline-radio',
      options: [
        'text',
        'email',
        'password',
        'tel',
        'url',
        'search',
      ],
    },
    status: { control: 'inline-radio', options: statuses },
    passwordToggle: {
      control: 'inline-radio',
      options: ['icon', 'text'],
      description: 'Só em `type="password"`.',
    },
    icon: {
      control: { type: 'select' as const },
      options: Object.keys(iconMapping),
      mapping: iconMapping,
      description: 'Ícone Lucide à direita (ex.: Mail, Search). Ignorado em password.',
      table: {
        type: { summary: 'Component (Lucide)' },
      },
    },
    modelValue: { control: false },
    id: { control: 'text' },
  },
  args: {
    type: 'text',
    label: 'E-mail',
    placeholder: 'seu@email.com',
    helperText: '',
    error: '',
    status: 'default',
    disabled: false,
    passwordToggle: 'icon',
    showLabel: 'Mostrar',
    hideLabel: 'Esconder',
    icon: NONE as unknown as Component,
  },
  render: args => ({
    components: { MInput },
    setup: () => ({
      args,
      valor: ref(''),
    }),
    template: '<div class="max-w-sm"><MInput v-bind="args" v-model="valor" /></div>',
  }),
} satisfies Meta<typeof MInput>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  parameters: {
    docs: {
      source: {
        // Acompanha os controles: troque tipo/status/ícone e o código muda junto.
        transform: (_code: string, ctx: { args: Record<string, unknown> }) => inputUsageFromArgs(ctx.args, iconName),
      },
    },
    [USAGE_PARAM]: { fromArgs: 'input' },
  },
}

export const Estados: Story = {
  parameters: code(sfc(['Mail'], `
<MInput v-model="email" label="E-mail" helper-text="Use o e-mail da compra" :icon="Mail" />
<MInput v-model="email" label="E-mail" error="Informe um e-mail válido" :icon="Mail" />
<MInput v-model="email" label="E-mail" status="success" helper-text="E-mail confirmado" :icon="Mail" />
<MInput v-model="email" label="E-mail" helper-text="Não pode ser alterado" disabled :icon="Mail" />`, [`const email = ref('')`])),
  render: () => ({
    components: { MInput },
    setup: () => ({
      statuses,
      Mail: markRaw(Mail),
    }),
    template: `
      <div class="flex flex-col gap-6">
        <p class="text-sm opacity-70">Passe o mouse e clique nos campos para ver hover e selecionado.</p>
        <div class="grid grid-cols-[repeat(2,minmax(0,280px))] gap-x-8 gap-y-6">
          <template v-for="s in statuses" :key="s">
            <MInput label="Label" placeholder="Placeholder" :status="s" :helper-text="'Helper Text (' + s + ')'" :icon="Mail" />
            <MInput label="Label" placeholder="Placeholder" :status="s" :helper-text="'Desabilitado (' + s + ')'" :icon="Mail" disabled />
          </template>
          <MInput placeholder="Sem label nem ajuda" aria-label="Exemplo" />
          <MInput placeholder="Com valor" model-value="Texto digitado" aria-label="Exemplo com valor" />
        </div>
      </div>`,
  }),
}

export const Senha: Story = {
  parameters: code(sfc([], `
<!-- Olho (padrão, como no Figma) -->
<MInput v-model="senha" type="password" label="Senha" autocomplete="current-password" />
<!-- Texto "Mostrar"/"Esconder" -->
<MInput v-model="senha" type="password" label="Senha" password-toggle="text" autocomplete="current-password" />
<!-- Textos customizados (ex.: outro idioma) -->
<MInput v-model="senha" type="password" label="Password" password-toggle="text" show-label="Show" hide-label="Hide" />`, [`const senha = ref('')`])),
  render: () => ({
    components: { MInput },
    setup: () => ({
      a: ref('abc123'),
      b: ref('abc123'),
      c: ref('abc123'),
    }),
    template: `
      <div class="flex max-w-sm flex-col gap-6">
        <MInput v-model="a" type="password" label="Senha (olho)" />
        <MInput v-model="b" type="password" label="Senha (texto)" password-toggle="text" />
        <MInput v-model="c" type="password" label="Password" password-toggle="text" show-label="Show" hide-label="Hide" />
        <MInput type="password" label="Desabilitado" password-toggle="text" model-value="abc123" disabled />
      </div>`,
  }),
}

export const ComIcone: Story = {
  name: 'Com ícone',
  parameters: code(sfc(['Search'], `
<MInput v-model="busca" type="search" placeholder="Buscar aula" aria-label="Buscar aula" :icon="Search" />`, [`const busca = ref('')`])),
  render: () => ({
    components: { MInput },
    setup: () => ({
      Search: markRaw(Search),
    }),
    template: '<div class="max-w-sm"><MInput type="search" placeholder="Buscar aula" aria-label="Buscar aula" :icon="Search" /></div>',
  }),
}

export const ExemploLogin: Story = {
  name: 'Exemplo: login',
  parameters: code(sfc([], `
<form class="flex flex-col gap-4" @submit.prevent="entrar">
  <MInput v-model="email" type="email" name="username" label="E-mail" autocomplete="username" :error="erroEmail" />
  <MInput v-model="senha" type="password" name="password" label="Senha" password-toggle="text" autocomplete="current-password" />
  <div class="flex items-center justify-between">
    <MCheckbox v-model="manterConectado" label="Continuar conectado" />
    <MLink to="/auth/password-reset">Esqueci minha senha</MLink>
  </div>
  <MButton kind="gradient" type="submit" block>ENTRAR</MButton>
</form>`, [
    `const email = ref('')`,
    `const senha = ref('')`,
    `const manterConectado = ref(false)`,
    `const erroEmail = ref('')`,
  ])),
  render: () => ({
    components: { MInput, MCheckbox, MButton, MLink },
    setup: () => {
      const email = ref('')
      const senha = ref('')
      const manter = ref(false)
      const erro = ref('')
      const entrar = () => {
        erro.value = email.value ? '' : 'Por favor, preencha o campo de email.'
      }
      return { email, senha, manter, erro, entrar }
    },
    template: `
      <form class="flex max-w-sm flex-col gap-4" @submit.prevent="entrar">
        <MInput v-model="email" type="email" name="username" label="E-mail" placeholder="seu@email.com" autocomplete="username" :error="erro" @input="erro = ''" />
        <MInput v-model="senha" type="password" name="password" label="Senha" placeholder="Senha" password-toggle="text" autocomplete="current-password" />
        <div class="flex items-center justify-between">
          <MCheckbox v-model="manter" label="Continuar conectado" />
          <MLink href="#">Esqueci minha senha</MLink>
        </div>
        <MButton kind="gradient" type="submit" block>ENTRAR</MButton>
      </form>`,
  }),
}
