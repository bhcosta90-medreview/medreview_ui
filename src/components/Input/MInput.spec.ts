import { mount } from '@vue/test-utils'
import { Mail } from 'lucide-vue-next'
import MInput from './MInput.vue'

const box = (w: ReturnType<typeof mount>) => w.get('[data-testid="m-input-box"]')

describe('mInput', () => {
  it('lê e escreve o v-model', async () => {
    const w = mount(MInput, {
      props: {
        'modelValue': 'a@b.com',
        'onUpdate:modelValue': (v: string) => w.setProps({ modelValue: v }),
      },
    })
    const input = w.get('input')
    expect(input.element.value).toBe('a@b.com')
    await input.setValue('novo@b.com')
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['novo@b.com'])
    expect(w.props('modelValue')).toBe('novo@b.com')
  })

  it('usa as medidas do Figma: altura 44, raio 14, padding 16, gap 10', () => {
    const classes = box(mount(MInput)).classes()
    for (const cls of [
      'h-11',
      'rounded-[14px]',
      'px-4',
      'gap-2.5',
      'border',
    ])
      expect(classes, cls).toContain(cls)
  })

  it('liga o rótulo ao campo pelo id', () => {
    const w = mount(MInput, {
      props: { label: 'E-mail' },
    })
    const id = w.get('input').attributes('id')
    expect(id).toBeTruthy()
    expect(w.get('label').attributes('for')).toBe(id)
    expect(w.get('label').text()).toBe('E-mail')
  })

  it('usa o id informado', () => {
    const w = mount(MInput, {
      props: { id: 'email', label: 'E-mail' },
    })
    expect(w.get('input').attributes('id')).toBe('email')
    expect(w.get('label').attributes('for')).toBe('email')
  })

  it('mostra o texto de ajuda ligado por aria-describedby', () => {
    const w = mount(MInput, {
      props: { helperText: 'Use o e-mail da compra' },
    })
    const p = w.get('p')
    expect(p.text()).toBe('Use o e-mail da compra')
    expect(w.get('input').attributes('aria-describedby')).toBe(p.attributes('id'))
    expect(p.classes()).toContain('text-[color:var(--input-helper)]')
  })

  it('sem texto de ajuda nem erro, não renderiza a mensagem', () => {
    const w = mount(MInput)
    expect(w.find('p').exists()).toBe(false)
    expect(w.get('input').attributes('aria-describedby')).toBeUndefined()
  })

  it('erro substitui o texto de ajuda, pinta de erro e marca aria-invalid', () => {
    const w = mount(MInput, {
      props: { helperText: 'Ajuda', error: 'Informe o e-mail' },
    })
    expect(w.get('p').text()).toBe('Informe o e-mail')
    expect(w.get('p').classes()).toContain('text-[color:var(--input-error-text)]')
    expect(box(w).classes()).toContain('border-[color:var(--input-error)]')
    expect(w.get('input').attributes('aria-invalid')).toBe('true')
  })

  it('status="error" sem mensagem também marca aria-invalid', () => {
    const w = mount(MInput, {
      props: { status: 'error' },
    })
    expect(w.get('input').attributes('aria-invalid')).toBe('true')
  })

  it('status="success" pinta borda, ícone e ajuda de sucesso', () => {
    const w = mount(MInput, {
      props: { status: 'success', helperText: 'Ok', icon: Mail },
    })
    expect(box(w).classes()).toContain('border-[color:var(--input-success)]')
    expect(w.get('[data-testid="m-input-icon"]').classes()).toContain('text-[color:var(--input-success)]')
    expect(w.get('p').classes()).toContain('text-[color:var(--input-success-text)]')
    expect(w.get('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('padrão: hover a 50% e foco na primária', () => {
    const classes = box(mount(MInput)).classes()
    expect(classes).toContain('[&:not(:focus-within):hover]:border-[color:var(--input-hover-border)]')
    expect(classes).toContain('focus-within:border-[color:var(--input-focus-border)]')
  })

  it('desabilitado: input disabled e visual de desabilitado, mesmo com erro', () => {
    const w = mount(MInput, {
      props: { disabled: true, error: 'Erro', label: 'E-mail' },
    })
    expect(w.get('input').attributes('disabled')).toBeDefined()
    expect(box(w).classes()).toContain('bg-[var(--input-disabled-bg)]')
    expect(box(w).classes()).not.toContain('border-[color:var(--input-error)]')
    expect(w.get('p').classes()).toContain('text-[color:var(--input-disabled-text)]')
    expect(w.get('label').classes()).toContain('text-[color:var(--input-disabled-text)]')
  })

  it('repassa atributos nativos ao input e class à raiz', () => {
    const w = mount(MInput, {
      attrs: {
        'name': 'username',
        'autocomplete': 'username',
        'required': '',
        'class': 'mb-4',
        'aria-describedby': 'externo',
      },
      props: { helperText: 'Ajuda' },
    })
    const input = w.get('input')
    expect(input.attributes('name')).toBe('username')
    expect(input.attributes('autocomplete')).toBe('username')
    expect(input.attributes('required')).toBeDefined()
    expect(input.classes()).not.toContain('mb-4')
    expect(w.classes()).toContain('mb-4')
    expect(input.attributes('aria-describedby')).toBe(`externo ${w.get('p').attributes('id')}`)
  })

  it('renderiza o ícone da direita', () => {
    const w = mount(MInput, {
      props: { icon: Mail },
    })
    expect(w.get('[data-testid="m-input-icon"]').find('svg').exists()).toBe(true)
  })

  describe('type="password"', () => {
    it('começa oculto e o olho alterna sem mudar o valor', async () => {
      const w = mount(MInput, {
        props: { type: 'password', modelValue: 'abc123' },
      })
      const input = w.get('input')
      const toggle = w.get('[data-testid="m-input-toggle"]')
      expect(input.attributes('type')).toBe('password')
      expect(toggle.attributes('type')).toBe('button')
      expect(toggle.attributes('aria-label')).toBe('Mostrar')
      expect(toggle.attributes('aria-controls')).toBe(input.attributes('id'))

      await toggle.trigger('click')
      expect(input.attributes('type')).toBe('text')
      expect(toggle.attributes('aria-label')).toBe('Esconder')
      expect(input.element.value).toBe('abc123')
      expect(w.emitted('update:modelValue')).toBeUndefined()

      await toggle.trigger('click')
      expect(input.attributes('type')).toBe('password')
    })

    it('formato texto mostra "Mostrar"/"Esconder"', async () => {
      const w = mount(MInput, {
        props: { type: 'password', passwordToggle: 'text' },
      })
      const toggle = w.get('[data-testid="m-input-toggle"]')
      expect(toggle.text()).toBe('Mostrar')
      expect(toggle.find('svg').exists()).toBe(false)
      expect(toggle.classes()).toContain('text-[color:var(--input-toggle-text)]')
      await toggle.trigger('click')
      expect(toggle.text()).toBe('Esconder')
      expect(w.get('input').attributes('type')).toBe('text')
    })

    it('aceita textos customizados', async () => {
      const w = mount(MInput, {
        props: {
          type: 'password',
          passwordToggle: 'text',
          showLabel: 'Show',
          hideLabel: 'Hide',
        },
      })
      const toggle = w.get('[data-testid="m-input-toggle"]')
      expect(toggle.text()).toBe('Show')
      await toggle.trigger('click')
      expect(toggle.text()).toBe('Hide')
    })

    it('ignora a prop icon', () => {
      const w = mount(MInput, {
        props: { type: 'password', icon: Mail },
      })
      expect(w.find('[data-testid="m-input-icon"]').exists()).toBe(false)
      expect(w.findAll('[data-testid="m-input-toggle"]')).toHaveLength(1)
    })

    it('desabilitado desabilita também o botão', () => {
      const w = mount(MInput, {
        props: { type: 'password', disabled: true },
      })
      expect(w.get('[data-testid="m-input-toggle"]').attributes('disabled')).toBeDefined()
    })
  })
})
