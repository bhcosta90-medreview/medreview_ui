import type { Config } from 'tailwindcss'
import preset from './src/tailwind-preset'

// Usado só pelo Storybook. Quem consome o pacote usa o preset no próprio config.
export default {
  presets: [preset],
  content: ['./src/**/*.{vue,ts}', './.storybook/**/*.{ts,vue}'],
} satisfies Config
