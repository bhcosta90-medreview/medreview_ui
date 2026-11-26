# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O que é

`@grupo-medreview/membros-ui-web`: design system da área de membros. Biblioteca Vue 3 + TypeScript, estilizada com Tailwind 3, documentada no Storybook 8. O consumidor previsto é o app Nuxt em `../membros` (integração ainda não feita; pacote publicado no GitHub Packages da org `grupo-medreview`).

## Referência visual

Design system no Figma: https://www.figma.com/design/QQ7ABbmrYlqts64yJkxoSg?node-id=326-2498 (fileKey `QQ7ABbmrYlqts64yJkxoSg`). **O Figma é a fonte da verdade** de cores, medidas e variações, inclusive quando diverge do `../membros`.

Onde fica cada coisa no arquivo:
- Cores das marcas: página "🌈 Cores" (`326:2498`) → frame "2 · Marca por vertical (atual)" → "Verticais" (`2527:82`). Só tem 4 verticais (R1, ORTOP, OFT, ANEST).
- Campo de texto: página "-- TextField" (`349:4948`), frames "Dark: Default Input" (`349:4976`) e "Light: Default Input" (`2201:6005`). Altura 44 (igual ao botão `md`).
- Checkbox: página "-- Checkbox" (`378:1608`), frames "Check Box Dark" (`1993:1859`) e "Check Box Light" (`379:1610`). O "Style 2" (quadradinho cheio) é o estado parcialmente marcado (`indeterminate`).
- Botão: página "-- Buttons" (`19:25`). Os frames mais atuais são "Light: Button With Text" (`2342:16883`) e "Dark: Button With Text & Icon" (`19:253`), com altura 40. O frame antigo "Button With Text" (`19:40`) ainda usa 44. A escala de tamanhos (xs a xl) está nos frames "Botão texto" (`2591:298`), "Botão ícone + texto" (`2598:876`) e "Tamanhos Botão Ícone" (`2598:3789`).
- Select: página "-- Dropdown" (`384:1069`), frames `891:287` (escuro) e `2330:545` (claro). O "Dropdown Select" (`891:1385`, múltiplo com chips) ainda não foi implementado.
- O nó da página de cores é grande demais para `get_design_context`; use `get_metadata` para achar o frame e peça o contexto do frame.

## Comandos

```bash
pnpm dev                       # gera themes.css e sobe o Storybook em :6006 (abre o navegador)
pnpm dev:no-open               # idem, sem abrir o navegador (usado pelo Lerd)
pnpm test                      # Vitest (jsdom)
pnpm vitest run src/components/Button/MButton.spec.ts   # um arquivo
pnpm vitest run -t "desabilitado"                       # por nome do teste
pnpm typecheck                 # vue-tsc
pnpm lint                      # ESLint (@antfu/eslint-config), que também formata
pnpm lint:fix                  # corrige/formata o que for automático
pnpm build                     # tokens + vite lib mode -> dist/
pnpm tokens                    # só regenera src/styles/themes.css
```

`src/styles/themes.css` é gerado (gitignored). Os scripts `dev`, `build` e `build-storybook` já rodam `npm run tokens` antes (com `npm`, não `pnpm`, para funcionar em ambientes sem o pnpm no PATH, como o serviço do Lerd).

## Arquitetura de temas

Fluxo: `src/tokens/palette.ts` → `themeVars(vertical, mode)` → `src/tokens/themeCss.ts` (via `scripts/build-theme-css.ts`) → `themes.css`.

- **`palette.ts`** tem três camadas: `brands` (cores da marca por vertical × modo, nomes do Figma: primary, accent, lightPrimary, darkPrimary…), `neutrals` (cinzas e estados por modo, iguais para todas as verticais) e `themeVars()`, que combina as duas e devolve as variáveis CSS resolvidas. As diferenças entre claro e escuro que não são só troca de valor (ex.: hover do primary é 50% da primária no escuro e light-primary-2 no claro) ficam em `themeVars()`.
- `vascreview` não existe no Figma; ela aponta para o mesmo objeto da `ortopreview`, como no membros.
- `brandGradients` (→ `--color-brand-gradient`, classe `bg-ds-brand-gradient`) **não está no Figma**: foi copiado do `menuGradient` do membros (botão "Entrar" do login). Fica fora de `brands` porque a `vascreview` tem gradiente próprio. Se o design definir outro, troque lá. O MButton usa esse gradiente no `kind="gradient"` (tokens `--btn-gradient-*`; texto por vertical/modo em `brandGradientText`, escuro nos gradientes claros do modo claro).
- Variáveis: `--color-*` são as gerais (mesmo padrão de nome do `useTheme.ts` do membros); `--btn-*`, `--input-*`, `--select-*`, `--checkbox-*` e `--link-*` são os tokens semânticos do botão, do campo, da lista do select, do checkbox e do link. Cores de formulário iguais em todas as verticais (superfície, bordas, erro, sucesso) ficam em `neutrals`. Para um novo componente, crie o prefixo dele (`--chip-*` etc.) em `themeVars()`.
- **`themes.css`** escopa as variáveis por `[data-vertical="…"][data-mode="…"]`, com r1/dark em `:root` como padrão.
- **`src/tailwind-preset.ts`** expõe só as cores gerais sob o namespace `ds` (`bg-ds-background`, `text-ds-text`, `bg-ds-primary`). O namespace é obrigatório: o membros usa daisyUI, que já define `primary`/`secondary`, e redefinir essas cores mudaria o app inteiro. Pelo mesmo motivo, nenhum componente usa classes `btn*`.
- O Storybook (`.storybook/preview.ts`) tem toolbar de vertical/modo; um decorator aplica `data-vertical`/`data-mode` em volta de cada story. O renderer Vue do Storybook não remonta a story quando um global muda (só atualiza args), então o decorator escreve num `reactive` de módulo a cada execução. Não leia `context.globals` dentro do `setup()` do decorator: o valor fica congelado.

## Convenções de componentes

- Componentes em `src/components/<Nome>/` com `M<Nome>.vue`, `types.ts`, `index.ts`, `M<Nome>.stories.ts` e `M<Nome>.spec.ts`; exportados em `src/index.ts`.
- Classes Tailwind escritas por extenso em mapas (`Record<Variant, string>`), nunca montadas por concatenação: o consumidor gera o CSS varrendo o `dist/` com o `content` do Tailwind, e classes interpoladas não seriam encontradas.
- Cores só via variáveis de tema: tokens do componente com valor arbitrário (`bg-[var(--btn-primary-bg)]`, `text-[color:var(--btn-on-primary)]`, sempre com o hint `color:` em `text-`/`border-`/`ring-`) ou `ds-*` do preset. Nada de hex nos componentes. Sombra via `[box-shadow:var(--…)]`.
- Hover e pressed com a variante `interactive:` do preset (`interactive:hover:`, `interactive:active:`), que equivale a `&:not(:disabled):not([aria-disabled="true"])`. Não use `enabled:`: `:enabled` nunca casa com `<a>`, e o MButton pode ser link. Por isso o consumidor **precisa** usar o preset, que é onde a variante está registrada.
- Fundos do MButton (`background-color` e `background-image`, inclusive nas variantes de hover/pressed) usam o important do Tailwind: `!bg-[var(--btn-primary-bg)]`, `!bg-transparent`, `![background-image:…]`, `interactive:hover:!bg-[…]`. O membros carrega um segundo preflight (`@unocss/reset/tailwind.css`) depois das utilities, e a regra `[type=button],[type=submit],button{background-color:transparent;background-image:none}` dele tem a mesma especificidade de uma classe e zeraria o fundo. Cor de texto, borda e sombra não precisam do `!`. Como todas as classes de fundo têm `!`, a ordem do Tailwind (variantes depois da base) continua valendo e hover/pressed vencem a base.
- MButton é polimórfico: `<button>` por padrão; com `href` vira `<a>`; com `to` usa o `NuxtLink`/`RouterLink` registrado no app (`useRouterLink()`, lido de `appContext.components`, sem depender de vue-router); `as` força o elemento. Link desabilitado/carregando vira `<a>` sem href, com `aria-disabled` e `tabindex=-1`.
- Ícones: Lucide. Os componentes recebem o componente do ícone por prop (`:icon="Plus"`) e o renderizam com `<component :is>`. O Figma dá o traço em px reais e o `stroke-width` do Lucide é medido na grade de 24, então `stroke-width` = traço × 24 / tamanho (ex.: 1,25 px num ícone de 20 = 1,5). No MButton o ícone varia com o `size`; MInput e MSelect usam tamanho fixo. O pacote não importa o Lucide: `lucide-vue-next` é só devDependency (stories/testes). Ícones internos do componente (o olho da senha, o ✓ do checkbox) são SVG inline (paths do Lucide ou do Figma), para o pacote não depender do Lucide. O ícone do campo segue o Figma: 16 px com `stroke-width` 1,5. Atenção: o `lucide-vue-next` está deprecated em favor de `@lucide/vue`, mas o `membros` ainda usa o `lucide-vue-next`.
- API do botão segue o Figma: `kind` (primary preenchido, secondary contorno, tertiary texto) × `color` (primary marca, vibrant destaque, tertiary neutro). O Figma não tem variante de erro. `size` segue o frame "Botão texto" (`2591:298`, página "-- Buttons"): altura/texto/padding horizontal/gap = xs 36/14/12/4, sm 40/14/14/6, md 44/16/16/6 (padrão), lg 48/16/20/8, xl 56/16/24/8; raio 10 em todos. No XL a instância desenhada mede 52, mas vale o texto (56). O lado com ícone tem 2 px a menos de padding; `iconOnly` é quadrado na altura. Ícone/traço por tamanho (frames "Botão ícone + texto" `2598:876` e "Tamanhos Botão Ícone" `2598:3789`): xs 16/1,25, sm 20/1,5, md-xl 24/2 px, ou seja, `stroke-width` do Lucide 1,875, 1,8 e 2 (mapa `iconSizes`); o spinner do `loading` acompanha o tamanho do ícone. Os frames de variações ainda estão desenhados com 40 (= `sm`). Mapas `sizeClasses`, `iconOnlySizeClasses` e `padding{Left,Right}Classes` do `MButton.vue`. Exceção fora do Figma: `kind="gradient"` (gradiente da marca, do login do membros), que ignora `color`, com hover/pressed sobrepondo um véu claro/escuro ao gradiente.
- Campos de formulário (`MInput`, `MCheckbox`, `MSelect`) usam `inheritAttrs: false`: os atributos nativos (`name`, `autocomplete`, `aria-*`, eventos) vão para o `<input>` e `class`/`style` para a raiz. Ids com `useId()` (estáveis no SSR do Nuxt), por isso a peerDependency é `vue ^3.5`. O checkbox é um `<input type="checkbox">` nativo (`peer sr-only`) sob a caixa desenhada; `indeterminate` vai como propriedade do DOM (`:indeterminate.prop`).
- Hover do campo usa `[&:not(:focus-within):hover]:` para o foco prevalecer (no Tailwind 3 `focus-within:` vem antes de `hover:` no CSS).
- MSelect (escolha única, página "-- Dropdown"): caixa igual à do MInput (tokens `--input-*`), mas ícone à esquerda de 20 px, chevron de 20 px que gira quando aberto, borda de 2 px no foco (1 px de borda + `inset` de 1 px, para o conteúdo não se mexer) e sem borda no desabilitado. Lista com tokens `--select-*`: padding 4, gap 2, raio 16, sombra "Hard Shadow"; itens de 48 com padding 8/24, gap 8, raio 6, ativo em `bg-surface-hover`; altura máxima de 6 itens (308 px). O foco é um `<button role="combobox">`; com `searchable` é um `<input role="combobox">` que mostra o rótulo escolhido fechado e o termo aberto. A lista tem `@mousedown.prevent` para não tirar o foco. **Fora do Figma**: erro (tokens de erro do MInput), item escolhido em `font-medium`, busca (`search` com debounce, `search('')` ao fechar depois de buscar, item "Nenhum resultado encontrado"), carregamento ("Carregando...") e `load-more`. O componente guarda a última opção escolhida para o rótulo não sumir quando a busca troca as `options`.
- MCheckboxTree **não está no Figma**: árvore de MCheckbox em N níveis. `items` (id, label, children) é só estrutura (nunca alterada); `v-model` = ids das folhas marcadas, níveis acima derivados (`tree.ts`). O nó recursivo (`CheckboxTreeNode.vue`) é interno, não exportado.
- MLink (link de texto) **não está no Figma** (a página "-- Anchor" é navegação dentro da página, não link): cor `--link-text` (primária da marca), Exo 2 14, sublinhado no hover/foco. Se o design definir um estilo, troque lá. MButton e MLink resolvem `to` com `useRouterLink()` (`src/utils/routerLink.ts`).
- Stories agrupadas por função: `Componentes/Forms/*` (Button, Checkbox, CheckboxTree, Input, Select) e `Componentes/Navigation/*` (Link).
- `vue` é external/peerDependency no build.
- Lint e formatação: ESLint com `@antfu/eslint-config` (`eslint.config.js`, mesmo padrão do `../membros`), sem Prettier. Rode `pnpm lint:fix` antes de commitar. Eventos emitidos em camelCase (`emit('loadMore')`); no template o consumidor continua usando `@load-more`.
- Toda story precisa de um snippet de **uso** (não o código interno da story): use `code(sfc([...ícones Lucide], template, [linhas do setup]))` em `parameters` (os componentes `M*` do template viram import sozinhos; `ref(` no setup importa o `ref`), que preenche o "Show code" da Docs (`docs.source.code`) e o painel "Como usar" (`parameters.usage`). Story controlada pelos Controls usa `usage: { fromArgs: '<componente>' }` (`'button'`, `'input'`, `'checkbox'`, `'select'`; `true` = botão) + `docs.source.transform`; o gerador de cada componente fica em `usageFromArgs()`. Os helpers ficam em `.storybook/usage.ts`, que também roda no manager (React): não importe Vue nem Lucide nele.
- O painel "Como usar" é um addon local em `.storybook/manager.ts` e abre selecionado por padrão (`selectedPanel`).

## Build

Vite em lib mode com duas entradas (`index`, `tailwind-preset`), formatos ES e CJS (o `tailwind.config.js` do membros usa `require`). `vite-plugin-dts` gera os tipos; ele é removido do Storybook em `.storybook/main.ts` (`viteFinal`). `themes.css` é copiado para `dist/` no `pnpm build`.

## Release

`.github/workflows/release.yml` roda a cada push na `main` e só orquestra: o setup comum (pnpm, Node 22, `pnpm install`) fica na action local `.github/actions/setup` (inputs `registry-url`/`scope` para o publish) e toda a lógica em shell fica em `.github/scripts/`, cada script com o seu `*.test.sh` (o `verify` roda todos). `check-changes.sh` (pacote mudou?), `source-branch.sh` (branch de origem pelo PR ou pela mensagem do merge) e `create-version.sh` (commit + tag + push atômico com retry; testado contra um remote bare temporário). Scripts do workflow vão em `.github/scripts/`; `scripts/` é do projeto (ex.: `build-theme-css.ts`). O job `verify` (`pnpm lint`, typecheck, `pnpm test`, testes de `.github/scripts/`, `pnpm build`) precisa passar para o `release` criar a versão, e o `release` só roda se o pacote mudou desde a última tag (`.github/scripts/package-changed.sh`, testado em `.github/scripts/package-changed.test.sh`): contam `src/**` menos `*.stories.*`/`*.spec.*`, `package.json`, `pnpm-lock.yaml`, `vite.config.ts`, `tsconfig*.json` e `scripts/build-theme-css.ts`; docs, CI, stories, testes, `.storybook/`, `eslint.config.js` e `tailwind.config.ts` (só do Storybook) não geram versão. Arquivo novo que mude o pacote fora dessa lista precisa entrar nela. A comparação é com a última tag, não com o push anterior, para um release que falhou não perder a mudança. A versão é calculada em `.github/scripts/next-version.sh`: base é a maior tag `X.Y.Z`/`vX.Y.Z` (ou `0.0.0`, via `.github/scripts/latest-tag.sh`, usado pelos dois scripts); branch com segmento `bugfix/` ou `hotfix/` sobe o patch, qualquer outra sobe o minor. O bot grava o `version` do `package.json`, commita `chore(release): X.Y.Z [skip ci]` e cria a tag `X.Y.Z` nesse commit (push atômico, com retry se a `main` andar). O job `publish` faz checkout da tag, `pnpm build` e `pnpm publish` no GitHub Packages (`publishConfig` no `package.json`) com o `GITHUB_TOKEN`. O escopo `@grupo-medreview` **tem** que ser o nome da org dona do repo (`grupo-medreview/system-designer-membros`); o GitHub Packages recusa outro. O job `storybook` roda sempre que o `verify` passa (e o `release` não falhou), com ou sem versão nova: faz checkout da tag criada ou, sem release, do commit do push, `pnpm build-storybook` e publica `storybook-static/` no GitHub Pages (público): https://grupo-medreview.github.io/system-designer-membros/. Exige, uma vez, Settings → Pages → Source: "GitHub Actions". O build do Storybook usa caminhos relativos, por isso funciona no subcaminho sem `base`. O `verify` também roda `pnpm build`, para não sair tag sem pacote. **Não altere o `version` do `package.json` à mão**; para subir o major, crie a tag manualmente (ex.: `1.0.0`). A `main` é protegida: o commit de versão é enviado com o token de um GitHub App (secrets `RELEASE_APP_ID` e `RELEASE_APP_PRIVATE_KEY`, via `actions/create-github-app-token`), que está na bypass list do ruleset; sem esses secrets o job cai no `GITHUB_TOKEN`, que só grava com a `main` desprotegida.

## Documentação de features

Os documentos de cada feature ficam em `docs-bhcosta90/<branch>/` (ignorado pelo gitignore global, não versionado).
