# @bhcosta90-medreview/membros-ui-web

Design system da área de membros (MedMembers): componentes Vue 3 + TypeScript estilizados com Tailwind 3, com temas por vertical (r1, anestreview, oftreview, vascreview, ortopreview) × modo (dark/light), documentados no Storybook.

Storybook publicado (última versão): https://bhcosta90-medreview.github.io/medreview_ui/

## Desenvolvimento

```bash
pnpm install
pnpm dev              # http://localhost:6006 (abre o navegador)
pnpm dev:no-open      # idem, sem abrir o navegador
pnpm test             # Vitest
pnpm typecheck
pnpm build            # gera dist/ (lib + preset + themes.css)
```

## Instalação (consumidor)

O pacote é privado e publicado no GitHub Packages da conta `bhcosta90-medreview` a cada merge na `main` (versão automática: `hotfix/*`/`bugfix/*` sobem o patch, as demais branches sobem o minor).

```ini
# .npmrc do projeto consumidor
@bhcosta90-medreview:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

`NPM_TOKEN` é um PAT clássico com `read:packages` de alguém com acesso à conta `bhcosta90-medreview` (variável de ambiente, nunca no arquivo).

```bash
pnpm add @bhcosta90-medreview/membros-ui-web
```

## Uso (consumidor)

```js
// tailwind.config.js
module.exports = {
  presets: [require('@bhcosta90-medreview/membros-ui-web/tailwind-preset').default],
  content: [
    // ...
    './node_modules/@bhcosta90-medreview/membros-ui-web/dist/**/*.{js,cjs}',
  ],
}
```

```ts
import type { SelectOption } from '@bhcosta90-medreview/membros-ui-web'
import { MButton, MCheckbox, MCheckboxTree, MInput, MLink, MSelect } from '@bhcosta90-medreview/membros-ui-web'
import '@bhcosta90-medreview/membros-ui-web/themes.css'
```

```vue
<script setup lang="ts">
import { Plus, Trash2 } from 'lucide-vue-next'
</script>

<template>
  <MButton :icon="Plus">
    Adicionar
  </MButton>
  <MButton kind="secondary" color="tertiary">
    Cancelar
  </MButton>
  <!-- size: "md" (40 px, padrão) ou "lg" (48 px, fora do Figma: ação principal da tela) -->
  <MButton size="lg">
    Atualizar informações
  </MButton>
  <MButton :icon="Trash2" icon-only aria-label="Excluir" />

  <MInput v-model="email" type="email" label="E-mail" autocomplete="username" :error="erroEmail" />
  <!-- password-toggle: "icon" (olho, padrão) ou "text" ("Mostrar"/"Esconder") -->
  <MInput v-model="senha" type="password" label="Senha" password-toggle="text" autocomplete="current-password" />
  <MCheckbox v-model="manterConectado" label="Continuar conectado" />
  <MLink to="/auth/password-reset">
    Esqueci minha senha
  </MLink>

  <!-- v-model = ids das folhas marcadas; items = { id, label, children? }[] -->
  <MCheckboxTree v-model="temas" :items="areas" all-label="Todas as áreas" />

  <!-- options = { value, label, disabled?, icon? }[]; @change recebe a opção inteira -->
  <MSelect v-model="perfil" :options="perfis" label="Perfil" :error="erroPerfil" />
  <!-- Busca controlada pelo app: o termo chega em @search (após 300 ms) e o app troca as options -->
  <MSelect
    v-model="instituicao"
    :options="instituicoes"
    label="Instituição de Ensino"
    searchable
    :loading="carregando"
    :has-more="temMais"
    @search="buscar"
    @load-more="carregarMais"
  />
</template>
```

Requer Vue 3.5 ou superior (os campos usam `useId()`).

O tema é escolhido pelos atributos na raiz (ou em qualquer ancestral):

```html
<html data-vertical="anestreview" data-mode="light">
```

Sem os atributos, vale o padrão r1/dark.
