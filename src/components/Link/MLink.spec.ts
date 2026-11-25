import { mount } from '@vue/test-utils'
import MLink from './MLink.vue'

describe('mLink', () => {
  it('href: renderiza <a href> com o texto', () => {
    const w = mount(MLink, {
      props: { href: '/ajuda' },
      slots: { default: 'Ajuda' },
    })
    expect(w.element.tagName).toBe('A')
    expect(w.attributes('href')).toBe('/ajuda')
    expect(w.text()).toBe('Ajuda')
  })

  it('usa a cor da marca, Exo 2 14 e sublinhado no hover', () => {
    const classes = mount(MLink, {
      props: { href: '#' },
    }).classes()
    for (const cls of [
      'text-[color:var(--link-text)]',
      'font-exo2',
      'text-sm',
      'hover:underline',
      'focus-visible:ring-2',
    ])
      expect(classes, cls).toContain(cls)
  })

  it('to: usa o NuxtLink/RouterLink registrado no app', () => {
    const NuxtLink = {
      name: 'NuxtLink',
      props: ['to'],
      template: '<a class="nuxt-link" :href="String(to)"><slot /></a>',
    }
    const w = mount(MLink, {
      props: { to: '/auth/password-reset' },
      slots: { default: 'Esqueci minha senha' },
      global: {
        components: { NuxtLink },
      },
    })
    expect(w.classes()).toContain('nuxt-link')
    expect(w.attributes('href')).toBe('/auth/password-reset')
    expect(w.classes()).toContain('text-[color:var(--link-text)]')
  })

  it('to sem router: vira <a href> (to string)', () => {
    const w = mount(MLink, {
      props: { to: '/cursos' },
    })
    expect(w.element.tagName).toBe('A')
    expect(w.attributes('href')).toBe('/cursos')
  })

  it('repassa atributos (target, rel)', () => {
    const w = mount(MLink, {
      props: { href: 'https://medreview.com.br' },
      attrs: { target: '_blank', rel: 'noopener' },
    })
    expect(w.attributes('target')).toBe('_blank')
    expect(w.attributes('rel')).toBe('noopener')
  })
})
