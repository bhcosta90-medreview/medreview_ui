import antfu from '@antfu/eslint-config'

export default antfu({
  vue: true,
  typescript: true,
  ignores: [
    'dist',
    'storybook-static',
    'docs-bhcosta90',
    'src/styles/themes.css',
  ],
})
