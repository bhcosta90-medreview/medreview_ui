import { brandGradients, brandGradientText, brands, modes, neutrals, normalizeVertical, themeVars, verticals, withAlpha } from './palette'
import { buildThemeCss } from './themeCss'

const color = /^(#[0-9A-F]{6}([0-9A-F]{2})?|transparent|none|rgba\(.+\)|(inset )?-?\d+(\.\d+)?(px)? .+|linear-gradient\(\d+deg(, #[0-9A-F]{6} [\d.]+%)+\))$/i

describe('palette', () => {
  it('tem as 5 verticais × 2 modos com todas as cores da marca em hex', () => {
    expect(Object.keys(brands).sort()).toEqual([...verticals].sort())
    for (const v of verticals) {
      for (const m of modes) {
        for (const [token, value] of Object.entries(brands[v][m]))
          expect(value, `${v}/${m}/${token}`).toMatch(/^#[0-9A-F]{6}$/i)
      }
    }
  })

  it('confere com valores de referência do Figma', () => {
    expect(brands.r1.dark.primary).toBe('#D6713A')
    expect(brands.r1.light.primary).toBe('#802FE9')
    expect(brands.anestreview.dark.accent).toBe('#80B4FF')
    expect(brands.oftreview.light.primary).toBe('#A66F00')
    expect(neutrals.dark.textOnPrimary).toBe('#101111')
    expect(neutrals.light.disabledBg).toBe('#EFF1F4')
  })

  it('vascreview espelha a ortopreview', () => {
    expect(brands.vascreview).toBe(brands.ortopreview)
  })

  it('withAlpha gera #RRGGBBAA', () => {
    expect(withAlpha('#D6713A', 0.1)).toBe('#D6713A1A')
    expect(withAlpha('#D6713A', 0.5)).toBe('#D6713A80')
  })

  it('themeVars resolve todos os tokens com valores válidos', () => {
    for (const v of verticals) {
      for (const m of modes) {
        for (const [name, value] of Object.entries(themeVars(v, m)))
          expect(value, `${v}/${m}/${name}`).toMatch(color)
      }
    }
  })

  it('hover do primary: 50% da primária no escuro, light-primary-2 no claro', () => {
    expect(themeVars('r1', 'dark')['--btn-primary-hover-bg']).toBe('#D6713A80')
    expect(themeVars('r1', 'light')['--btn-primary-hover-bg']).toBe('#B686F4')
  })

  it('gradiente da marca vem do menuGradient do membros, com vasc própria', () => {
    expect(Object.keys(brandGradients).sort()).toEqual([...verticals].sort())
    expect(themeVars('r1', 'dark')['--color-brand-gradient']).toBe(
      'linear-gradient(90deg, #643E2D 0%, #E58D56 33.43%, #9F6A49 62.69%, #602700 96.6%)',
    )
    expect(brandGradients.vascreview).not.toEqual(brandGradients.ortopreview)
  })

  it('tokens do botão gradient: fundo = gradiente da marca, texto escuro nos gradientes claros', () => {
    expect(Object.keys(brandGradientText).sort()).toEqual([...verticals].sort())
    expect(themeVars('r1', 'dark')['--btn-gradient-bg']).toBe(brandGradients.r1.dark)
    expect(themeVars('r1', 'dark')['--btn-gradient-text']).toBe('#FFFFFF')
    expect(themeVars('anestreview', 'light')['--btn-gradient-text']).toBe('#111213')
    expect(themeVars('oftreview', 'light')['--btn-gradient-text']).toBe('#191C1F')
  })

  it('tokens do campo conferem com o Figma ("-- TextField")', () => {
    const dark = themeVars('r1', 'dark')
    const light = themeVars('r1', 'light')
    expect(dark['--input-bg']).toBe('#1A1F25')
    expect(dark['--input-border']).toBe('#617188')
    expect(dark['--input-hover-border']).toBe('#D6713A80')
    expect(dark['--input-focus-border']).toBe('#D6713A')
    expect(dark['--input-error']).toBe('#EC8DB0')
    expect(dark['--input-success']).toBe('#7CE1A7')
    expect(light['--input-bg']).toBe('#FFFFFF')
    expect(light['--input-border']).toBe('#D1D9E0')
    expect(light['--input-hover-border']).toBe('#8730EA80')
    expect(light['--input-focus-border']).toBe('#802FE9')
    expect(light['--input-error']).toBe('#B52C63')
    expect(light['--input-error-text']).toBe('#741538')
    expect(light['--input-success-text']).toBe('#226341')
  })

  it('tokens do checkbox conferem com o Figma ("-- Checkbox")', () => {
    const dark = themeVars('r1', 'dark')
    const light = themeVars('r1', 'light')
    expect(dark['--checkbox-border']).toBe('#8A98AC')
    expect(dark['--checkbox-active']).toBe('#D6713A')
    expect(dark['--checkbox-mark']).toBe('#1A1F25')
    expect(dark['--checkbox-focus-ring']).toBe('#D6713A80')
    expect(light['--checkbox-border']).toBe('#556371')
    expect(light['--checkbox-mark']).toBe('#FFFFFF')
    expect(light['--checkbox-focus-ring']).toBe('#ECE0FA')
    expect(light['--checkbox-disabled-mark']).toBe('#8A98AC')
  })

  it('normalizeVertical cai para r1 com vertical desconhecida', () => {
    expect(normalizeVertical('xpto')).toBe('r1')
    expect(normalizeVertical('oftreview')).toBe('oftreview')
  })

  it('tokens do select seguem a página "-- Dropdown"', () => {
    const dark = themeVars('anestreview', 'dark')
    const light = themeVars('anestreview', 'light')
    expect(dark['--select-item-active-bg']).toBe('#38444F')
    expect(light['--select-item-active-bg']).toBe('#D1D9E0')
    expect(dark['--select-menu-border']).toBe(dark['--input-border'])
    expect(dark['--select-menu-shadow']).toBe('0 4px 20px 0 rgba(100,61,44,0.1), 0 4px 4px 0 #00B6F10D')
    expect(dark['--select-chevron']).toBe('#EFF1F4')
    expect(light['--select-chevron']).toBe('#38444F')
  })

  it('tokens do card seguem a página "-- Cards" (iguais em todas as verticais)', () => {
    for (const v of verticals) {
      const dark = themeVars(v, 'dark')
      const light = themeVars(v, 'light')
      expect(dark['--card-bg'], v).toBe('#1A1F25')
      expect(light['--card-bg'], v).toBe('#FFFFFF')
      expect(dark['--card-shadow'], v).toBe('none')
      expect(light['--card-shadow'], v).toBe('5px 4px 20px 0 rgba(46,20,84,0.1), 0 1px 4px 0 rgba(12,12,13,0.1), 0 1px 4px 0 rgba(12,12,13,0.05)')
    }
  })
})

describe('buildThemeCss', () => {
  const css = buildThemeCss()

  it('gera um bloco por vertical/modo e o padrão em :root', () => {
    expect(css).toContain(':root {')
    for (const v of verticals) {
      for (const m of modes)
        expect(css).toContain(`[data-vertical="${v}"][data-mode="${m}"] {`)
    }
  })

  it('declara as variáveis com os valores resolvidos', () => {
    const block = css.split('[data-vertical="anestreview"][data-mode="light"] {')[1].split('}')[0]
    expect(block).toContain('--btn-primary-bg: #00B6F1;')
    expect(block).toContain('--btn-on-primary: #FFFFFF;')
    expect(block).toContain('--btn-disabled-bg: #EFF1F4;')
  })
})
