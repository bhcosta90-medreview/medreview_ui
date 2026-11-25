import type { StorybookConfig } from '@storybook/vue3-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|mdx)'],
  addons: ['@storybook/addon-essentials', '@storybook/addon-interactions'],
  framework: { name: '@storybook/vue3-vite', options: {} },
  // O vite.config.ts é o do build da lib; no Storybook não precisamos gerar .d.ts.
  viteFinal: config => ({
    ...config,
    plugins: (config.plugins ?? []).flat().filter(p => !(p && typeof p === 'object' && 'name' in p && p.name === 'vite:dts')),
  }),
}

export default config
