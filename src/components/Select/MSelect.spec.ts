import type { SelectOption } from './types'
import { mount } from '@vue/test-utils'
import { Mail, User } from 'lucide-vue-next'
import { markRaw, nextTick } from 'vue'
import MSelect from './MSelect.vue'

const options: SelectOption[] = [
  { value: 'est', label: 'Estudante' },
  { value: 'res', label: 'Residente', disabled: true },
  { value: 'esp', label: 'Especialista' },
  { value: 4, label: 'Outro' },
]

const box = (w: ReturnType<typeof mount>) => w.get('[data-testid="m-select-box"]')
const combobox = (w: ReturnType<typeof mount>) => w.get('[role="combobox"]')
const listbox = (w: ReturnType<typeof mount>) => w.find('[role="listbox"]')
const optionEls = (w: ReturnType<typeof mount>) => w.findAll('[data-testid="m-select-option"]')

function mountSelect(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
  const w = mount(MSelect, {
    props: {
      options,
      'onUpdate:modelValue': (v: unknown) => w.setProps({ modelValue: v as string }),
      ...props,
    },
    attrs,
    attachTo: document.body,
  })
  return w
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('mSelect', () => {
  describe('caixa', () => {
    it('usa as medidas do Figma: altura 44, raio 14, padding 16, gap 10', () => {
      const classes = box(mountSelect()).classes()
      for (const cls of [
        'h-11',
        'rounded-[14px]',
        'px-4',
        'gap-2.5',
        'border',
      ])
        expect(classes, cls).toContain(cls)
    })

    it('mostra o rótulo ligado ao combobox', () => {
      const w = mountSelect({ label: 'Perfil' })
      const id = combobox(w).attributes('id')
      expect(id).toBeTruthy()
      expect(w.get('label').attributes('for')).toBe(id)
      expect(w.get('label').text()).toBe('Perfil')
    })

    it('usa o id informado', () => {
      const w = mountSelect({ id: 'perfil', label: 'Perfil' })
      expect(combobox(w).attributes('id')).toBe('perfil')
      expect(w.get('label').attributes('for')).toBe('perfil')
    })

    it('mostra o placeholder sem valor', () => {
      const w = mountSelect({ placeholder: 'Selecione' })
      expect(w.get('[data-testid="m-select-value"]').text()).toBe('Selecione')
      expect(w.get('[data-testid="m-select-value"]').classes()).toContain('text-[color:var(--input-placeholder)]')
    })

    it('mostra o rótulo da opção do v-model', () => {
      const w = mountSelect({ modelValue: 4, placeholder: 'Selecione' })
      expect(w.get('[data-testid="m-select-value"]').text()).toBe('Outro')
      expect(w.get('[data-testid="m-select-value"]').classes()).toContain('text-[color:var(--input-text)]')
    })

    it('renderiza o ícone da esquerda e o chevron', () => {
      const w = mountSelect({
        icon: markRaw(User),
      })
      expect(w.get('[data-testid="m-select-icon"]').find('svg').exists()).toBe(true)
      expect(w.get('[data-testid="m-select-chevron"]').find('svg').exists()).toBe(true)
    })

    it('mostra o texto de ajuda ligado por aria-describedby', () => {
      const w = mountSelect({ helperText: 'Escolha um perfil' })
      const p = w.get('p')
      expect(p.text()).toBe('Escolha um perfil')
      expect(combobox(w).attributes('aria-describedby')).toBe(p.attributes('id'))
      expect(p.classes()).toContain('text-[color:var(--input-helper)]')
    })

    it('erro substitui a ajuda, pinta a borda e marca aria-invalid', () => {
      const w = mountSelect({ helperText: 'Ajuda', error: 'Campo obrigatório' })
      expect(w.get('p').text()).toBe('Campo obrigatório')
      expect(w.get('p').classes()).toContain('text-[color:var(--input-error-text)]')
      expect(box(w).classes()).toContain('border-[color:var(--input-error)]')
      expect(combobox(w).attributes('aria-invalid')).toBe('true')
    })

    it('padrão: hover a 50% e foco com borda de 2 px na primária', () => {
      const classes = box(mountSelect()).classes()
      expect(classes).toContain('[&:not(:focus-within):hover]:border-[color:var(--input-hover-border)]')
      expect(classes).toContain('focus-within:border-[color:var(--input-focus-border)]')
      expect(classes).toContain('focus-within:[box-shadow:inset_0_0_0_1px_var(--input-focus-border)]')
    })

    it('repassa atributos ao combobox e class/style à raiz', () => {
      const w = mountSelect({}, {
        'aria-label': 'Perfil',
        'name': 'perfil',
        'class': 'mb-4',
        'style': 'width: 10px;',
      })
      expect(combobox(w).attributes('aria-label')).toBe('Perfil')
      expect(combobox(w).attributes('name')).toBe('perfil')
      expect(combobox(w).classes()).not.toContain('mb-4')
      expect(w.classes()).toContain('mb-4')
      expect(w.attributes('style')).toContain('width: 10px')
    })
  })

  describe('abrir e fechar', () => {
    it('abre e fecha no clique', async () => {
      const w = mountSelect()
      expect(listbox(w).exists()).toBe(false)
      expect(combobox(w).attributes('aria-expanded')).toBe('false')
      await combobox(w).trigger('click')
      expect(listbox(w).exists()).toBe(true)
      expect(combobox(w).attributes('aria-expanded')).toBe('true')
      expect(optionEls(w).map(o => o.text())).toEqual([
        'Estudante',
        'Residente',
        'Especialista',
        'Outro',
      ])
      await combobox(w).trigger('click')
      expect(listbox(w).exists()).toBe(false)
    })

    it.each(['Enter', ' ', 'ArrowDown', 'ArrowUp'])('abre com a tecla "%s"', async (key) => {
      const w = mountSelect()
      await combobox(w).trigger('keydown', { key })
      expect(listbox(w).exists()).toBe(true)
    })

    it('fecha com Esc sem mudar a escolha', async () => {
      const w = mountSelect({ modelValue: 'est' })
      await combobox(w).trigger('click')
      await combobox(w).trigger('keydown', { key: 'ArrowDown' })
      await combobox(w).trigger('keydown', { key: 'Escape' })
      expect(listbox(w).exists()).toBe(false)
      expect(w.emitted('update:modelValue')).toBeUndefined()
    })

    it('fecha com Tab', async () => {
      const w = mountSelect()
      await combobox(w).trigger('click')
      await combobox(w).trigger('keydown', { key: 'Tab' })
      expect(listbox(w).exists()).toBe(false)
    })

    it('clique fora fecha sem mudar a escolha', async () => {
      const w = mountSelect({ modelValue: 'est' })
      await combobox(w).trigger('click')
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
      await nextTick()
      expect(listbox(w).exists()).toBe(false)
      expect(w.emitted('update:modelValue')).toBeUndefined()
    })

    it('clique dentro da lista não fecha por "clique fora"', async () => {
      const w = mountSelect()
      await combobox(w).trigger('click')
      await listbox(w).trigger('mousedown')
      expect(listbox(w).exists()).toBe(true)
    })

    it('a lista abaixo da caixa usa as medidas do Figma', async () => {
      const w = mountSelect()
      await combobox(w).trigger('click')
      const classes = listbox(w).classes()
      for (const cls of [
        'absolute',
        'top-full',
        'rounded-2xl',
        'p-1',
        'border',
        'max-h-[308px]',
        'overflow-y-auto',
        'bg-[var(--select-menu-bg)]',
        '[box-shadow:var(--select-menu-shadow)]',
      ])
        expect(classes, cls).toContain(cls)
      const item = optionEls(w)[0].classes()
      for (const cls of [
        'h-12',
        'gap-2',
        'pl-2',
        'pr-6',
        'rounded-md',
      ])
        expect(item, cls).toContain(cls)
    })

    it('disabled não abre', async () => {
      const w = mountSelect({ disabled: true, label: 'Perfil' })
      expect(combobox(w).attributes('disabled')).toBeDefined()
      await combobox(w).trigger('click')
      await combobox(w).trigger('keydown', { key: 'Enter' })
      expect(listbox(w).exists()).toBe(false)
      expect(box(w).classes()).toContain('bg-[var(--input-disabled-bg)]')
      expect(w.get('label').classes()).toContain('text-[color:var(--input-disabled-text)]')
    })
  })

  describe('escolha', () => {
    it('clique na opção emite update:modelValue e change e fecha', async () => {
      const w = mountSelect()
      await combobox(w).trigger('click')
      await optionEls(w)[2].trigger('click')
      expect(w.emitted('update:modelValue')).toEqual([
        ['esp'],
      ])
      expect(w.emitted('change')).toEqual([
        [options[2]],
      ])
      expect(listbox(w).exists()).toBe(false)
      expect(w.get('[data-testid="m-select-value"]').text()).toBe('Especialista')
    })

    it('opção desabilitada não é escolhida', async () => {
      const w = mountSelect()
      await combobox(w).trigger('click')
      expect(optionEls(w)[1].attributes('aria-disabled')).toBe('true')
      await optionEls(w)[1].trigger('click')
      expect(w.emitted('update:modelValue')).toBeUndefined()
      expect(listbox(w).exists()).toBe(true)
    })

    it('teclado: setas pulam desabilitadas, Home/End e Enter escolhe', async () => {
      const w = mountSelect()
      const cb = combobox(w)
      await cb.trigger('keydown', { key: 'ArrowDown' })
      const active = () => cb.attributes('aria-activedescendant')
      const idOf = (i: number) => optionEls(w)[i].attributes('id')
      expect(active()).toBe(idOf(0))
      await cb.trigger('keydown', { key: 'ArrowDown' })
      expect(active()).toBe(idOf(2))
      await cb.trigger('keydown', { key: 'End' })
      expect(active()).toBe(idOf(3))
      await cb.trigger('keydown', { key: 'ArrowDown' })
      expect(active()).toBe(idOf(3))
      await cb.trigger('keydown', { key: 'Home' })
      expect(active()).toBe(idOf(0))
      await cb.trigger('keydown', { key: 'ArrowDown' })
      await cb.trigger('keydown', { key: 'ArrowUp' })
      expect(active()).toBe(idOf(0))
      await cb.trigger('keydown', { key: 'End' })
      await cb.trigger('keydown', { key: 'Enter' })
      expect(w.emitted('update:modelValue')).toEqual([
        [4],
      ])
      expect(w.emitted('change')).toEqual([
        [options[3]],
      ])
      expect(listbox(w).exists()).toBe(false)
    })

    it('ao abrir, o item ativo é a opção escolhida', async () => {
      const w = mountSelect({ modelValue: 'esp' })
      await combobox(w).trigger('click')
      expect(combobox(w).attributes('aria-activedescendant')).toBe(optionEls(w)[2].attributes('id'))
      expect(optionEls(w)[2].classes()).toContain('bg-[var(--select-item-active-bg)]')
    })

    it('mouse sobre o item o torna ativo', async () => {
      const w = mountSelect()
      await combobox(w).trigger('click')
      await optionEls(w)[3].trigger('mouseenter')
      expect(combobox(w).attributes('aria-activedescendant')).toBe(optionEls(w)[3].attributes('id'))
    })

    it('renderiza o ícone da opção', async () => {
      const w = mountSelect({
        options: [
          {
            value: 1,
            label: 'E-mail',
            icon: markRaw(Mail),
          },
        ],
      })
      await combobox(w).trigger('click')
      expect(optionEls(w)[0].find('svg').exists()).toBe(true)
    })
  })

  describe('aRIA', () => {
    it('combobox liga o listbox e as opções marcam aria-selected', async () => {
      const w = mountSelect({ modelValue: 'est' })
      const cb = combobox(w)
      expect(cb.attributes('aria-haspopup')).toBe('listbox')
      await cb.trigger('click')
      const lb = listbox(w)
      expect(cb.attributes('aria-controls')).toBe(lb.attributes('id'))
      const opts = w.findAll('[role="option"]')
      expect(opts[0].attributes('aria-selected')).toBe('true')
      expect(opts[2].attributes('aria-selected')).toBe('false')
    })
  })

  describe('searchable', () => {
    it('ao abrir, a caixa vira campo de texto e emite search após a espera', async () => {
      vi.useFakeTimers()
      const w = mountSelect({ searchable: true, searchDebounce: 300 })
      const input = w.get('input[role="combobox"]')
      expect(input.attributes('aria-autocomplete')).toBe('list')
      await input.trigger('click')
      expect(listbox(w).exists()).toBe(true)
      await input.setValue('esp')
      vi.advanceTimersByTime(299)
      expect(w.emitted('search')).toBeUndefined()
      await input.setValue('espe')
      vi.advanceTimersByTime(299)
      expect(w.emitted('search')).toBeUndefined()
      vi.advanceTimersByTime(1)
      expect(w.emitted('search')).toEqual([
        ['espe'],
      ])
    })

    it('mantém o rótulo da opção escolhida quando as options mudam', async () => {
      const w = mountSelect({ searchable: true })
      const input = w.get('input[role="combobox"]')
      await input.trigger('click')
      await optionEls(w)[0].trigger('click')
      await w.setProps({
        options: [
          { value: 'x', label: 'Outra instituição' },
        ],
      })
      expect((input.element as HTMLInputElement).value).toBe('Estudante')
    })

    it('valor inicial aparece preenchido', () => {
      const w = mountSelect({ searchable: true, modelValue: 'esp' })
      expect((w.get('input[role="combobox"]').element as HTMLInputElement).value).toBe('Especialista')
    })

    it('mostra "sem resultados" com a lista vazia', async () => {
      const w = mountSelect({ searchable: true, options: [] })
      await w.get('input[role="combobox"]').trigger('click')
      expect(w.get('[data-testid="m-select-empty"]').text()).toBe('Nenhum resultado encontrado')
    })

    it('aceita textos customizados', async () => {
      const w = mountSelect({
        searchable: true,
        options: [],
        noResultsText: 'Nada',
        loading: true,
        loadingText: 'Buscando',
      })
      await w.get('input[role="combobox"]').trigger('click')
      expect(w.find('[data-testid="m-select-empty"]').exists()).toBe(false)
      expect(w.get('[data-testid="m-select-loading"]').text()).toBe('Buscando')
    })

    it('sem searchable não mostra "sem resultados"', async () => {
      const w = mountSelect({ options: [] })
      await combobox(w).trigger('click')
      expect(w.find('[data-testid="m-select-empty"]').exists()).toBe(false)
    })
  })

  describe('carregamento e load-more', () => {
    function scrollToEnd(el: HTMLElement, { scrollHeight = 600, clientHeight = 300, scrollTop = 300 } = {}) {
      Object.defineProperty(el, 'scrollHeight', { configurable: true, value: scrollHeight })
      Object.defineProperty(el, 'clientHeight', { configurable: true, value: clientHeight })
      el.scrollTop = scrollTop
      el.dispatchEvent(new Event('scroll'))
    }

    it('mostra o item de carregamento no fim da lista', async () => {
      const w = mountSelect({ loading: true })
      await combobox(w).trigger('click')
      expect(w.get('[data-testid="m-select-loading"]').text()).toBe('Carregando...')
    })

    it('emite load-more ao rolar perto do fim com hasMore', async () => {
      const w = mountSelect({ hasMore: true })
      await combobox(w).trigger('click')
      scrollToEnd(listbox(w).element as HTMLElement)
      expect(w.emitted('loadMore')).toHaveLength(1)
    })

    it('não emite longe do fim', async () => {
      const w = mountSelect({ hasMore: true })
      await combobox(w).trigger('click')
      scrollToEnd(listbox(w).element as HTMLElement, { scrollTop: 0 })
      expect(w.emitted('loadMore')).toBeUndefined()
    })

    it('não emite sem hasMore nem durante o carregamento', async () => {
      const w = mountSelect({ hasMore: false })
      await combobox(w).trigger('click')
      scrollToEnd(listbox(w).element as HTMLElement)
      await w.setProps({ hasMore: true, loading: true })
      scrollToEnd(listbox(w).element as HTMLElement)
      expect(w.emitted('loadMore')).toBeUndefined()
    })
  })
})
