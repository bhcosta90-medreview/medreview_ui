import type { UsageParameter } from './usage'
// Painel "Como usar": mostra, na visão de cada story, o código para copiar no app.
// O manager do Storybook é React; createElement evita configurar JSX aqui.
import { createElement as h } from 'react'
import { AddonPanel, SyntaxHighlighter } from 'storybook/internal/components'
import { addons, types, useArgs, useParameter } from 'storybook/internal/manager-api'
import { USAGE_PARAM, usageFromArgs } from './usage'

const ADDON_ID = 'medreview/usage'
const PANEL_ID = `${ADDON_ID}/panel`

function UsagePanel() {
  const usage = useParameter<UsageParameter | undefined>(USAGE_PARAM, undefined)
  const [args] = useArgs()
  const code = usage?.fromArgs
    ? usageFromArgs(usage.fromArgs, args)
    : usage?.code

  if (!code) {
    return h('div', {
      style: { padding: 16, opacity: 0.7 },
    }, 'Esta story não tem exemplo de uso.')
  }

  return h(SyntaxHighlighter, {
    language: 'html',
    copyable: true,
    bordered: false,
    padded: true,
    format: false,
  }, code)
}

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Como usar',
    match: ({ viewMode }) => viewMode === 'story',
    render: ({ active }) => h(AddonPanel, { active: !!active }, h(UsagePanel)),
  })
})

// Abre a story já no painel "Como usar".
addons.setConfig({ selectedPanel: PANEL_ID })
