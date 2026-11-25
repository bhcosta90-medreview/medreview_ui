import type { ThemeMode, Vertical } from './palette'
import { defaultMode, defaultVertical, modes, themeVars, verticals } from './palette'

function declarations(vertical: Vertical, mode: ThemeMode): string {
  return Object.entries(themeVars(vertical, mode))
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')
}

/**
 * Gera o CSS dos temas: um bloco por vertical/modo, escopado por
 * `[data-vertical][data-mode]`, mais o padrão (r1/dark) em `:root`.
 */
export function buildThemeCss(): string {
  const blocks = [
    `/* Gerado por scripts/build-theme-css.ts a partir de src/tokens/palette.ts. Não edite à mão. */`,
    `:root {\n${declarations(defaultVertical, defaultMode)}\n}`,
  ]
  for (const vertical of verticals) {
    for (const mode of modes)
      blocks.push(`[data-vertical="${vertical}"][data-mode="${mode}"] {\n${declarations(vertical, mode)}\n}`)
  }
  return `${blocks.join('\n\n')}\n`
}
