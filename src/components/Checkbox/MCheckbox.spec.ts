import { mount } from '@vue/test-utils'
import MCheckbox from './MCheckbox.vue'

const box = (w: ReturnType<typeof mount>) => w.get('[data-testid="m-checkbox-box"]')

function controlled(props: Record<string, unknown> = {}) {
  const w = mount(MCheckbox, {
    props: {
      'modelValue': false,
      'onUpdate:modelValue': (v: boolean) => w.setProps({ modelValue: v }),
      'onUpdate:indeterminate': (v: boolean) => w.setProps({ indeterminate: v }),
      ...props,
    },
  })
  return w
}

describe('mCheckbox', () => {
  it('é um checkbox nativo ligado ao rótulo', () => {
    const w = mount(MCheckbox, {
      props: { label: 'Continuar conectado' },
    })
    const input = w.get('input')
    expect(input.attributes('type')).toBe('checkbox')
    expect(w.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(w.text()).toBe('Continuar conectado')
  })

  it('usa as medidas do Figma: caixa 20, raio 4, gap 10', () => {
    const w = mount(MCheckbox, {
      props: { label: 'x' },
    })
    expect(box(w).classes()).toEqual(expect.arrayContaining(['size-5', 'rounded', 'border']))
    expect(w.classes()).toContain('gap-2.5')
  })

  it('não depende da linha de base da caixa (não desloca ao marcar)', () => {
    // inline-flex alinha pela linha de base do 1º item; o ✓ mudaria essa linha.
    expect(mount(MCheckbox, {
      props: { label: 'x' },
    }).classes()).toContain('align-middle')
  })

  it('alterna o v-model ao mudar', async () => {
    const w = controlled()
    await w.get('input').setValue(true)
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual([true])
    expect(w.find('[data-testid="m-checkbox-check"]').exists()).toBe(true)
    expect(box(w).classes()).toContain('bg-[var(--checkbox-active)]')

    await w.get('input').setValue(false)
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual([false])
    expect(w.find('[data-testid="m-checkbox-check"]').exists()).toBe(false)
  })

  it('clicar no rótulo alterna (no DOM)', async () => {
    const w = controlled({ label: 'Texto' })
    document.body.appendChild(w.element)
    ;(w.element as HTMLLabelElement).click()
    await w.vm.$nextTick()
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual([true])
    w.unmount()
  })

  it('texto muda de cor quando marcado', async () => {
    const w = controlled({ label: 'Texto' })
    const text = () => w.get('label > span:last-child').classes()
    expect(text()).toContain('text-[color:var(--checkbox-label)]')
    await w.setProps({ modelValue: true })
    expect(text()).toContain('text-[color:var(--checkbox-checked-label)]')
  })

  it('desabilitado não alterna e usa o visual de desabilitado', () => {
    const w = mount(MCheckbox, {
      props: { disabled: true, modelValue: true, label: 'x' },
    })
    expect(w.get('input').attributes('disabled')).toBeDefined()
    expect(box(w).classes()).toContain('bg-[var(--checkbox-disabled-mark)]')
    expect(w.classes()).toContain('cursor-not-allowed')
    expect(w.get('label > span:last-child').classes()).toContain('text-[color:var(--checkbox-disabled-text)]')
  })

  describe('indeterminate', () => {
    it('aplica a propriedade do DOM e o quadradinho', () => {
      const w = mount(MCheckbox, {
        props: { indeterminate: true },
      })
      expect((w.get('input').element as HTMLInputElement).indeterminate).toBe(true)
      expect(w.find('[data-testid="m-checkbox-dash"]').exists()).toBe(true)
      expect(w.find('[data-testid="m-checkbox-check"]').exists()).toBe(false)
      expect(box(w).classes()).toContain('border-[color:var(--checkbox-active)]')
    })

    it('ao clicar, marca e sai do estado parcial', async () => {
      const w = controlled({ indeterminate: true })
      await w.get('input').setValue(true)
      expect(w.emitted('update:indeterminate')?.slice(-1)[0]).toEqual([false])
      expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual([true])
      expect(w.find('[data-testid="m-checkbox-check"]').exists()).toBe(true)
      expect((w.get('input').element as HTMLInputElement).indeterminate).toBe(false)
    })

    it('marca mesmo se o valor já era true', async () => {
      const w = controlled({ indeterminate: true, modelValue: true })
      // O navegador inverteria: true → false.
      await w.get('input').setValue(false)
      expect(w.emitted('update:indeterminate')?.slice(-1)[0]).toEqual([false])
      expect(w.emitted('update:modelValue') ?? []).not.toContainEqual([false])
      expect(w.props('modelValue')).toBe(true)
      expect((w.get('input').element as HTMLInputElement).checked).toBe(true)
      expect(w.find('[data-testid="m-checkbox-check"]').exists()).toBe(true)
    })
  })

  it('repassa atributos ao input e class à raiz', () => {
    const w = mount(MCheckbox, {
      attrs: { 'name': 'manter', 'aria-label': 'Manter conectado', 'class': 'mt-2' },
      props: { value: 'sim' },
    })
    const input = w.get('input')
    expect(input.attributes('name')).toBe('manter')
    expect(input.attributes('aria-label')).toBe('Manter conectado')
    expect(input.attributes('value')).toBe('sim')
    expect(w.classes()).toContain('mt-2')
  })
})
