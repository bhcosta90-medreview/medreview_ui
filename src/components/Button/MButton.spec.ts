import { mount } from '@vue/test-utils'
import { ArrowRight, Plus } from 'lucide-vue-next'
import MButton from './MButton.vue'

const has = (w: ReturnType<typeof mount>, cls: string) => w.classes().includes(cls)

describe('mButton', () => {
  it('renderiza o texto e usa kind/color primary por padrão', () => {
    const w = mount(MButton, {
      slots: { default: 'Salvar' },
    })
    expect(w.text()).toBe('Salvar')
    expect(w.attributes('type')).toBe('button')
    expect(has(w, '!bg-[var(--btn-primary-bg)]')).toBe(true)
    expect(has(w, 'text-[color:var(--btn-on-primary)]')).toBe(true)
  })

  it('usa as medidas do Figma (md): altura 44, raio 10, padding 16, gap 6', () => {
    const w = mount(MButton)
    for (const cls of [
      'h-11',
      'rounded-[10px]',
      'pl-4',
      'pr-4',
      'gap-1.5',
      'text-base',
      'font-semibold',
    ])
      expect(has(w, cls), cls).toBe(true)
  })

  it.each([
    ['primary', 'primary', '!bg-[var(--btn-primary-bg)]'],
    ['primary', 'vibrant', '!bg-[var(--btn-accent-bg)]'],
    ['primary', 'tertiary', '!bg-[var(--btn-neutral-bg)]'],
    ['secondary', 'primary', 'border-[color:var(--btn-highlight)]'],
    ['secondary', 'vibrant', 'border-[color:var(--btn-vibrant-outline-border)]'],
    ['secondary', 'tertiary', 'border-[color:var(--btn-neutral-outline-border)]'],
    ['tertiary', 'primary', 'text-[color:var(--btn-highlight)]'],
    ['tertiary', 'vibrant', '!bg-[var(--btn-inverse-bg)]'],
    ['tertiary', 'tertiary', '!bg-[var(--btn-neutral-ghost-bg)]'],
  ] as const)('aplica kind=%s color=%s', (kind, color, cls) => {
    expect(has(mount(MButton, {
      props: { kind, color },
    }), cls)).toBe(true)
  })

  describe('kind="gradient"', () => {
    it('preenche com o gradiente da marca e ignora color', () => {
      const w = mount(MButton, {
        props: { kind: 'gradient', color: 'tertiary' },
      })
      expect(has(w, '![background-image:var(--btn-gradient-bg)]')).toBe(true)
      expect(has(w, 'text-[color:var(--btn-gradient-text)]')).toBe(true)
      expect(has(w, '!bg-[var(--btn-neutral-bg)]')).toBe(false)
    })

    it('hover e pressed sobrepõem um véu ao gradiente, só quando acionável', () => {
      const states = mount(MButton, {
        props: { kind: 'gradient' },
      }).classes().filter(c => c.includes('hover:') || c.includes('active:'))
      expect(states).toContain('interactive:hover:![background-image:linear-gradient(var(--btn-gradient-hover-overlay),var(--btn-gradient-hover-overlay)),var(--btn-gradient-bg)]')
      expect(states).toContain('interactive:active:![background-image:linear-gradient(var(--btn-gradient-pressed-overlay),var(--btn-gradient-pressed-overlay)),var(--btn-gradient-bg)]')
      expect(states.every(c => c.startsWith('interactive:'))).toBe(true)
    })

    it('desabilitado perde o gradiente e usa o visual de desabilitado', () => {
      const w = mount(MButton, {
        props: { kind: 'gradient', disabled: true },
      })
      expect(has(w, '!bg-[var(--btn-disabled-bg)]')).toBe(true)
      expect(has(w, '![background-image:var(--btn-gradient-bg)]')).toBe(false)
    })
  })

  it('fundos saem com important para vencer o preflight duplicado do consumidor', () => {
    const backgroundClasses = (w: ReturnType<typeof mount>) => w.classes().filter(c => /(?:^|:)!?(?:bg-|\[background-image:)/.test(c) && !c.startsWith('focus-visible:'))
    const cases = [
      ...(['primary', 'secondary', 'tertiary'] as const).flatMap(kind => (['primary', 'vibrant', 'tertiary'] as const).map(color => ({ kind, color }))),
      { kind: 'gradient' as const },
      { disabled: true },
      { disabled: true, color: 'vibrant' as const },
    ]
    for (const props of cases) {
      const classes = backgroundClasses(mount(MButton, { props }))
      expect(classes.length, JSON.stringify(props)).toBeGreaterThan(0)
      for (const cls of classes)
        expect(cls.replace(/^(\w+:)*/, ''), cls).toMatch(/^!/)
    }
    expect(has(mount(MButton, {
      props: { kind: 'gradient' },
    }), '![background-image:var(--btn-gradient-bg)]')).toBe(true)
    expect(has(mount(MButton, {
      props: { kind: 'primary' },
    }), '!bg-[var(--btn-primary-bg)]')).toBe(true)
  })

  it('hover e pressed só valem com o botão acionável (variante interactive:)', () => {
    const w = mount(MButton)
    const states = w.classes().filter(c => c.includes('hover:') || c.includes('active:'))
    expect(states.length).toBeGreaterThan(0)
    expect(states.every(c => c.startsWith('interactive:'))).toBe(true)
  })

  it('emite click quando ativo', async () => {
    const w = mount(MButton)
    await w.trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
  })

  it('desabilitado: atributo disabled, visual de desabilitado e sem click', async () => {
    const w = mount(MButton, {
      props: { disabled: true, kind: 'secondary' },
    })
    expect(w.attributes('disabled')).toBeDefined()
    expect(has(w, '!bg-[var(--btn-disabled-bg)]')).toBe(true)
    expect(has(w, 'border-[color:var(--btn-highlight)]')).toBe(false)
    await w.trigger('click')
    expect(w.emitted('click')).toBeUndefined()
  })

  it('desabilitado vibrant ganha borda', () => {
    expect(has(mount(MButton, {
      props: { disabled: true, color: 'vibrant' },
    }), 'border-[color:var(--btn-disabled-border)]')).toBe(true)
  })

  it('carregando: spinner, aria-busy, padding do lado do ícone e sem click', async () => {
    const w = mount(MButton, {
      props: { loading: true },
    })
    expect(w.find('[data-testid="m-button-spinner"]').exists()).toBe(true)
    expect(w.attributes('aria-busy')).toBe('true')
    expect(w.attributes('disabled')).toBeDefined()
    expect(has(w, 'pl-3.5')).toBe(true)
    await w.trigger('click')
    expect(w.emitted('click')).toBeUndefined()
  })

  it('carregando: o spinner ocupa o lugar do ícone inicial', () => {
    const w = mount(MButton, {
      props: { loading: true },
      slots: { leading: '<i>L</i>' },
    })
    expect(w.find('[data-testid="m-button-leading"]').exists()).toBe(false)
  })

  it('ícones: padding 14 do lado do ícone (md) e ordem correta', () => {
    const w = mount(MButton, {
      slots: { default: 'Texto', leading: '<i>L</i>', trailing: '<i>T</i>' },
    })
    expect(has(w, 'pl-3.5')).toBe(true)
    expect(has(w, 'pr-3.5')).toBe(true)
    const html = w.html()
    expect(html.indexOf('m-button-leading')).toBeLessThan(html.indexOf('Texto'))
    expect(html.indexOf('m-button-trailing')).toBeGreaterThan(html.indexOf('Texto'))
  })

  it('icon/iconRight: renderiza o Lucide com 24 px e traço do Figma (md)', () => {
    const w = mount(MButton, {
      props: { icon: Plus, iconRight: ArrowRight },
      slots: { default: 'Texto' },
    })
    const svgs = w.findAll('svg')
    expect(svgs).toHaveLength(2)
    for (const svg of svgs) {
      expect(svg.attributes('width')).toBe('24')
      expect(svg.attributes('stroke-width')).toBe('2')
      expect(svg.attributes('aria-hidden')).toBe('true')
    }
    expect(w.find('[data-testid="m-button-leading"] svg').classes().join(' ')).toContain('lucide-plus')
    expect(w.find('[data-testid="m-button-trailing"] svg').classes().join(' ')).toContain('lucide-arrow-right')
    expect(has(w, 'pl-3.5')).toBe(true)
    expect(has(w, 'pr-3.5')).toBe(true)
  })

  it('slot tem prioridade sobre a prop icon', () => {
    const w = mount(MButton, {
      props: { icon: Plus },
      slots: { leading: '<i class="custom">L</i>' },
    })
    expect(w.find('.custom').exists()).toBe(true)
    expect(w.find('svg').exists()).toBe(false)
  })

  it('iconOnly com icon: só o ícone, sem texto', () => {
    const w = mount(MButton, {
      props: { iconOnly: true, icon: Plus },
      slots: { default: 'não aparece' },
      attrs: { 'aria-label': 'Adicionar' },
    })
    expect(w.text()).toBe('')
    expect(w.findAll('svg')).toHaveLength(1)
    expect(has(w, 'w-11')).toBe(true)
  })

  it('carregando com icon: o spinner substitui o ícone', () => {
    const w = mount(MButton, {
      props: { loading: true, icon: Plus },
    })
    expect(w.find('[data-testid="m-button-spinner"]').exists()).toBe(true)
    expect(w.find('.lucide-plus').exists()).toBe(false)
  })

  it('iconOnly: quadrado 44×44 sem padding (md)', () => {
    const w = mount(MButton, {
      props: { iconOnly: true },
      slots: { default: '<i>+</i>' },
      attrs: { 'aria-label': 'Adicionar' },
    })
    expect(has(w, 'w-11')).toBe(true)
    expect(has(w, 'px-0')).toBe(true)
    expect(w.attributes('aria-label')).toBe('Adicionar')
  })

  describe('size (Figma: "Tamanhos de botão")', () => {
    // [size, altura, fonte, gap, padding sem ícone (l/r), padding do lado do ícone (l/r), iconOnly]
    const table = [
      [
        'xs',
        'h-9',
        'text-sm',
        'gap-1',
        'pl-3',
        'pr-3',
        'pl-2.5',
        'pr-2.5',
        'w-9',
      ],
      [
        'sm',
        'h-10',
        'text-sm',
        'gap-1.5',
        'pl-3.5',
        'pr-3.5',
        'pl-3',
        'pr-3',
        'w-10',
      ],
      [
        'md',
        'h-11',
        'text-base',
        'gap-1.5',
        'pl-4',
        'pr-4',
        'pl-3.5',
        'pr-3.5',
        'w-11',
      ],
      [
        'lg',
        'h-12',
        'text-base',
        'gap-2',
        'pl-5',
        'pr-5',
        'pl-[18px]',
        'pr-[18px]',
        'w-12',
      ],
      [
        'xl',
        'h-14',
        'text-base',
        'gap-2',
        'pl-6',
        'pr-6',
        'pl-[22px]',
        'pr-[22px]',
        'w-14',
      ],
    ] as const

    it('padrão é md: altura 44, texto 16, padding 16', () => {
      const w = mount(MButton)
      expect(has(w, 'h-11')).toBe(true)
      expect(has(w, 'text-base')).toBe(true)
      expect(has(w, 'pl-4')).toBe(true)
      expect(has(w, 'pr-4')).toBe(true)
    })

    it.each(table)('size="%s": altura, fonte, gap e padding', (size, h, text, gap, pl, pr) => {
      const w = mount(MButton, {
        props: { size },
      })
      for (const c of [h, text, gap, pl, pr])
        expect(has(w, c)).toBe(true)
      for (const other of table.filter(t => t[0] !== size))
        expect(has(w, other[1])).toBe(false)
    })

    it.each(table)('size="%s": lado do ícone com 2 px a menos', (size, _h, _t, _g, pl, pr, plIcon, prIcon) => {
      const left = mount(MButton, {
        props: { size, icon: Plus },
      })
      expect(has(left, plIcon)).toBe(true)
      expect(has(left, pr)).toBe(true)
      const right = mount(MButton, {
        props: { size, iconRight: Plus },
      })
      expect(has(right, pl)).toBe(true)
      expect(has(right, prIcon)).toBe(true)
    })

    it.each(table)('size="%s": iconOnly quadrado na altura', (size, h, _t, _g, _pl, _pr, _pli, _pri, width) => {
      const w = mount(MButton, {
        props: { iconOnly: true, icon: Plus, size },
        attrs: { 'aria-label': 'Adicionar' },
      })
      expect(has(w, h)).toBe(true)
      expect(has(w, width)).toBe(true)
      expect(has(w, 'px-0')).toBe(true)
    })

    // Figma: xs 16 px / 1,25 px, sm 20 / 1,5, md-xl 24 / 2 (traço em px reais,
    // convertido para a grade de 24 do Lucide: traço × 24 / tamanho).
    it.each([
      ['xs', '16', '1.875', 'size-4'],
      ['sm', '20', '1.8', 'size-5'],
      ['md', '24', '2', 'size-6'],
      ['lg', '24', '2', 'size-6'],
      ['xl', '24', '2', 'size-6'],
    ] as const)('size="%s": ícone de %s px com stroke-width %s', (size, px, stroke, box) => {
      const w = mount(MButton, {
        props: { size, icon: Plus, iconRight: ArrowRight },
        slots: { default: 'Texto' },
      })
      for (const svg of w.findAll('svg')) {
        expect(svg.attributes('width')).toBe(px)
        expect(svg.attributes('stroke-width')).toBe(stroke)
      }
      expect(w.find('[data-testid="m-button-leading"]').classes()).toContain(box)
      expect(w.find('[data-testid="m-button-trailing"]').classes()).toContain(box)
      const loading = mount(MButton, {
        props: { size, loading: true },
      })
      expect(loading.find('[data-testid="m-button-spinner"]').classes()).toContain(box)
    })

    it('raio de 10 px em todos os tamanhos', () => {
      for (const [size] of table) {
        expect(has(mount(MButton, {
          props: { size },
        }), 'rounded-[10px]')).toBe(true)
      }
    })
  })

  it('block ocupa a largura toda', () => {
    expect(has(mount(MButton, {
      props: { block: true },
    }), 'w-full')).toBe(true)
    expect(has(mount(MButton), 'w-full')).toBe(false)
  })

  it('não usa classes btn* (evita colisão com o daisyUI)', () => {
    const w = mount(MButton, {
      props: { kind: 'secondary', loading: true },
    })
    expect(w.classes().some(c => c.startsWith('btn'))).toBe(false)
  })

  describe('como link', () => {
    it('é <button type="button"> por padrão', () => {
      const w = mount(MButton)
      expect(w.element.tagName).toBe('BUTTON')
      expect(w.attributes('type')).toBe('button')
    })

    it('href: renderiza <a href> sem type/disabled e repassa target/rel', () => {
      const w = mount(MButton, {
        props: { href: 'https://grupomedreview.com.br/' },
        attrs: { target: '_blank', rel: 'noopener' },
      })
      expect(w.element.tagName).toBe('A')
      expect(w.attributes('href')).toBe('https://grupomedreview.com.br/')
      expect(w.attributes('target')).toBe('_blank')
      expect(w.attributes('rel')).toBe('noopener')
      expect(w.attributes('type')).toBeUndefined()
      expect(w.attributes('disabled')).toBeUndefined()
      expect(has(w, 'no-underline')).toBe(true)
    })

    it('to: usa o RouterLink/NuxtLink registrado no app', () => {
      const NuxtLink = {
        name: 'NuxtLink',
        props: ['to'],
        template: '<a class="nuxt-link" :href="String(to)"><slot /></a>',
      }
      const w = mount(MButton, {
        props: { to: '/cursos' },
        slots: { default: 'Cursos' },
        global: {
          components: { NuxtLink },
        },
      })
      expect(w.find('a.nuxt-link').attributes('href')).toBe('/cursos')
      expect(w.text()).toBe('Cursos')
    })

    it('to sem router registrado: cai para <a href>', () => {
      const w = mount(MButton, {
        props: { to: '/cursos' },
      })
      expect(w.element.tagName).toBe('A')
      expect(w.attributes('href')).toBe('/cursos')
    })

    it('link desabilitado: <a> sem href, aria-disabled, fora do Tab e sem click', async () => {
      const w = mount(MButton, {
        props: { href: '/x', disabled: true },
      })
      expect(w.element.tagName).toBe('A')
      expect(w.attributes('href')).toBeUndefined()
      expect(w.attributes('aria-disabled')).toBe('true')
      expect(w.attributes('tabindex')).toBe('-1')
      expect(has(w, '!bg-[var(--btn-disabled-bg)]')).toBe(true)
      await w.trigger('click')
      expect(w.emitted('click')).toBeUndefined()
    })

    it('link carregando: sem navegação, com spinner', () => {
      const w = mount(MButton, {
        props: { to: '/x', loading: true },
      })
      expect(w.attributes('href')).toBeUndefined()
      expect(w.attributes('aria-disabled')).toBe('true')
      expect(w.find('[data-testid="m-button-spinner"]').exists()).toBe(true)
    })

    it('link ativo emite click', async () => {
      const w = mount(MButton, {
        props: { href: '#' },
      })
      await w.trigger('click')
      expect(w.emitted('click')).toHaveLength(1)
    })

    it('as: renderiza o componente informado com o to', () => {
      const CustomLink = {
        props: ['to'],
        template: '<a class="custom" :data-to="to"><slot /></a>',
      }
      const w = mount(MButton, {
        props: { as: CustomLink, to: '/y' },
      })
      expect(w.find('a.custom').attributes('data-to')).toBe('/y')
    })
  })
})
