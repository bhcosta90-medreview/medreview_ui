import { mount } from '@vue/test-utils'
import { textVariants } from '../../tokens/typography'
import MText from './MText.vue'

describe('mText', () => {
  it('sem variant: <p> com body-2 e o conteúdo do slot', () => {
    const w = mount(MText, {
      slots: { default: 'Texto' },
    })
    expect(w.element.tagName).toBe('P')
    expect(w.classes()).toEqual(['text-ds-body-2'])
    expect(w.text()).toBe('Texto')
  })

  it.each([
    ['display-1', 'H1'],
    ['display-2', 'H1'],
    ['display-3', 'H1'],
    ['title-1', 'H2'],
    ['title-2', 'H3'],
    ['title-3', 'H4'],
    ['body-1', 'P'],
    ['helper', 'P'],
    ['subtitle', 'P'],
    ['secondary-1', 'P'],
  ] as const)('%s: tag padrão %s', (variant, tagName) => {
    expect(mount(MText, {
      props: { variant },
    }).element.tagName).toBe(tagName)
  })

  it('cada variant usa só a própria classe da escala (sem cor)', () => {
    for (const variant of textVariants) {
      expect(mount(MText, {
        props: { variant },
      }).classes(), variant).toEqual([`text-ds-${variant}`])
    }
  })

  it('as: troca a tag e mantém o visual', () => {
    const w = mount(MText, {
      props: { variant: 'title-2', as: 'span' },
    })
    expect(w.element.tagName).toBe('SPAN')
    expect(w.classes()).toEqual(['text-ds-title-2'])
  })

  it('repassa atributos e soma classes do consumidor', () => {
    const w = mount(MText, {
      props: { variant: 'helper' },
      attrs: { id: 'ajuda', class: 'text-ds-primary' },
    })
    expect(w.attributes('id')).toBe('ajuda')
    expect(w.classes()).toEqual(expect.arrayContaining(['text-ds-helper', 'text-ds-primary']))
  })
})
