# @medreview/membros-ui-web

Design system da área de membros (MedMembers): componentes Vue 3 + TypeScript estilizados com Tailwind 3, com temas por vertical (r1, anestreview, oftreview, vascreview, ortopreview) × modo (dark/light), documentados no Storybook.

## Desenvolvimento

```bash
pnpm install
pnpm storybook        # http://localhost:6006
pnpm test             # Vitest
pnpm typecheck
pnpm build            # gera dist/ (lib + preset + themes.css)
```

## Uso (consumidor)

```js
// tailwind.config.js
module.exports = {
  presets: [require('@medreview/membros-ui-web/tailwind-preset').default],
  content: [
    // ...
    './node_modules/@medreview/membros-ui-web/dist/**/*.{js,cjs}',
  ],
}
```

```ts
import '@medreview/membros-ui-web/themes.css'
import { MButton, MCheckbox, MCheckboxTree, MInput, MLink } from '@medreview/membros-ui-web'
```

```vue
<script setup lang="ts">
import { Plus, Trash2 } from 'lucide-vue-next'
</script>

<template>
  <MButton :icon="Plus">Adicionar</MButton>
  <MButton kind="secondary" color="tertiary">Cancelar</MButton>
  <!-- size: "md" (40 px, padrão) ou "lg" (48 px, fora do Figma: ação principal da tela) -->
  <MButton size="lg">Atualizar informações</MButton>
  <MButton :icon="Trash2" icon-only aria-label="Excluir" />

  <MInput v-model="email" type="email" label="E-mail" autocomplete="username" :error="erroEmail" />
  <!-- password-toggle: "icon" (olho, padrão) ou "text" ("Mostrar"/"Esconder") -->
  <MInput v-model="senha" type="password" label="Senha" password-toggle="text" autocomplete="current-password" />
  <MCheckbox v-model="manterConectado" label="Continuar conectado" />
  <MLink to="/auth/password-reset">Esqueci minha senha</MLink>

  <!-- v-model = ids das folhas marcadas; items = { id, label, children? }[] -->
  <MCheckboxTree v-model="temas" :items="areas" all-label="Todas as áreas" />
</template>
```

Requer Vue 3.5 ou superior (os campos usam `useId()`).

O tema é escolhido pelos atributos na raiz (ou em qualquer ancestral):

```html
<html data-vertical="anestreview" data-mode="light">
```

Sem os atributos, vale o padrão r1/dark.
