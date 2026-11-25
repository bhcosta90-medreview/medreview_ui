import type { Preview } from '@storybook/vue3'
import { reactive, toRefs } from 'vue'
import { defaultMode, defaultVertical, modes, verticals } from '../src/tokens/palette'
import './storybook.css'

const themeState = reactive({ vertical: defaultVertical as string, mode: defaultMode as string })

const verticalLabels: Record<string, string> = {
  r1: 'MedReview (r1)',
  anestreview: 'Anest Review',
  oftreview: 'Oft Review',
  vascreview: 'Vasc Review',
  ortopreview: 'Ortop Review',
}

const preview: Preview = {
  globalTypes: {
    vertical: {
      description: 'Vertical (marca)',
      toolbar: {
        title: 'Vertical',
        icon: 'paintbrush',
        items: verticals.map(v => ({ value: v, title: verticalLabels[v] ?? v })),
        dynamicTitle: true,
      },
    },
    mode: {
      description: 'Modo claro/escuro',
      toolbar: {
        title: 'Modo',
        icon: 'mirror',
        items: modes.map(m => ({
          value: m,
          title: m === 'dark'
            ? 'Escuro'
            : 'Claro',
          icon: m === 'dark'
            ? 'moon'
            : 'sun',
        })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { vertical: defaultVertical, mode: defaultMode },
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
  },
  decorators: [
    (story, context) => {
      // O renderer Vue não remonta a story quando um global muda: só atualiza
      // os args. Por isso o tema fica num estado reativo atualizado aqui, a
      // cada execução do decorator, e não num valor capturado no setup().
      themeState.vertical = context.globals.vertical ?? defaultVertical
      themeState.mode = context.globals.mode ?? defaultMode
      return {
        components: { story },
        setup: () => toRefs(themeState),
        template: `
        <div :data-vertical="vertical" :data-mode="mode"
             class="min-h-screen bg-ds-background p-8 font-exo2 text-ds-text">
          <story />
        </div>`,
      }
    },
  ],
}

export default preview
