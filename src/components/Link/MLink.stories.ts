import type { Meta, StoryObj } from '@storybook/vue3'
import { sfc, USAGE_PARAM } from '../../../.storybook/usage'
import MLink from './MLink.vue'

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
  title: 'Componentes/Navigation/Link',
  component: MLink,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Link de texto. **Fora do Figma** (o design não tem link de texto; a página "-- Anchor" é navegação dentro da página): texto na cor da marca, sublinhado no hover, como o "Esqueci minha senha" do login. `href` vira `<a>`; `to` usa o `NuxtLink`/`RouterLink` do app.',
      },
    },
  },
  argTypes: {
    href: { control: 'text' },
    to: { control: 'text' },
  },
  args: { href: '#' },
  render: args => ({
    components: { MLink },
    setup: () => ({ args }),
    template: '<MLink v-bind="args">Esqueci minha senha</MLink>',
  }),
} satisfies Meta<typeof MLink>

export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  parameters: code(sfc([], `
<!-- Rota interna (NuxtLink/RouterLink do app) -->
<MLink to="/auth/password-reset">Esqueci minha senha</MLink>
<!-- Link externo -->
<MLink href="https://medreview.com.br" target="_blank" rel="noopener">Site da MedReview</MLink>`)),
}
