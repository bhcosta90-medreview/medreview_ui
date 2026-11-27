// @vitest-environment node
import postcss from 'postcss'
import tailwindcss from 'tailwindcss'
import preset from '../tailwind-preset'
import { textTags, textVariants, typography } from './typography'

/** CSS gerado pelo Tailwind com o preset para as classes de `html`. */
async function css(html: string): Promise<string> {
  const result = await postcss([
    tailwindcss({
      presets: [preset],
      content: [
        { raw: html, extension: 'html' },
      ],
      corePlugins: { preflight: false },
    }),
  ]).process('@tailwind utilities;', { from: undefined })
  return result.css
}

describe('typography', () => {
  it('tem estilo e tag para os 14 estilos', () => {
    expect(textVariants).toHaveLength(14)
    expect(Object.keys(typography).sort()).toEqual([...textVariants].sort())
    expect(Object.keys(textTags).sort()).toEqual([...textVariants].sort())
  })

  it('valores do Figma (fonte, tamanho, peso) e alturas de linha combinadas', () => {
    expect(typography['display-1']).toMatchObject({ fontSize: '2.5rem', lineHeight: '3rem', fontWeight: '700' })
    expect(typography['title-2']).toMatchObject({ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: '600' })
    // 25,888 px em 16 (mesmo valor do MInput/MSelect)
    expect(Number.parseFloat(typography['body-2'].lineHeight) * 16).toBeCloseTo(25.888, 3)
    expect(typography.subtitle).toMatchObject({ fontSize: '0.625rem', fontWeight: '500' })
    expect(typography['secondary-1'].fontFamily).toContain('Orbitron')
    expect(typography['body-1'].fontFamily).toContain('"Exo 2"')
  })

  it('o preset gera text-ds-<variant> completa, inclusive com variante responsiva', async () => {
    const out = await css('<p class="text-ds-display-1 md:text-ds-secondary-3">')
    expect(out).toMatch(/\.text-ds-display-1 \{[^}]*font-family: "Exo 2", sans-serif;[^}]*font-size: 2\.5rem;[^}]*line-height: 3rem;[^}]*font-weight: 700/)
    expect(out).toMatch(/@media \(min-width: 768px\) \{\s*\.md\\:text-ds-secondary-3 \{[^}]*font-family: Orbitron, sans-serif/)
    expect(out).not.toContain('color')
  })

  it('só gera as classes usadas', async () => {
    const out = await css('<p class="text-ds-helper">')
    expect(out).toContain('.text-ds-helper')
    expect(out).not.toContain('.text-ds-display-1')
  })

  it('font-orbitron no preset', async () => {
    expect(await css('<p class="font-orbitron">')).toMatch(/font-family: Orbitron, sans-serif/)
  })
})
