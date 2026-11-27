import { mount } from '@vue/test-utils'
import MCard from './MCard.vue'

describe('mCard', () => {
  it('div por padrão, com o conteúdo do slot', () => {
    const w = mount(MCard, {
      slots: { default: '<p>Conteúdo</p>' },
    })
    expect(w.element.tagName).toBe('DIV')
    expect(w.find('p').text()).toBe('Conteúdo')
  })

  it('superfície, raio 20, sombra do tema e conteúdo cortado, sem padding nem cor', () => {
    const classes = mount(MCard).classes()
    expect(classes).toEqual(expect.arrayContaining([
      'bg-[var(--card-bg)]',
      'rounded-[20px]',
      '[box-shadow:var(--card-shadow)]',
      'overflow-hidden',
    ]))
    expect(classes.filter(c => /^(?:p[xytrbl]?-|text-)/.test(c))).toEqual([])
  })

  it('as: troca a tag e mantém o visual', () => {
    const w = mount(MCard, {
      props: { as: 'section' },
    })
    expect(w.element.tagName).toBe('SECTION')
    expect(w.classes()).toContain('bg-[var(--card-bg)]')
  })

  it('soma classes e repassa atributos do consumidor', () => {
    const w = mount(MCard, {
      attrs: { 'class': 'p-6', 'aria-label': 'Resumo' },
    })
    expect(w.classes()).toEqual(expect.arrayContaining(['p-6', 'rounded-[20px]']))
    expect(w.attributes('aria-label')).toBe('Resumo')
  })
})
