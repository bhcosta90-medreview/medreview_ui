import type { CheckboxTreeItem } from './types'
import { mount } from '@vue/test-utils'
import MCheckboxTree from './MCheckboxTree.vue'
import { leafIds, stateOf, toggleLeaves } from './tree'

// 4 níveis contando o "todas": todas → área → especialidade → tema.
const items: CheckboxTreeItem[] = [
  {
    id: 'clinica',
    label: 'Clínica médica',
    children: [
      {
        id: 'cardio',
        label: 'Cardiologia',
        children: [
          { id: 'ic', label: 'Insuficiência cardíaca' },
          { id: 'arritmias', label: 'Arritmias' },
        ],
      },
      {
        id: 'pneumo',
        label: 'Pneumologia',
        children: [
          { id: 'asma', label: 'Asma' },
          { id: 'dpoc', label: 'DPOC' },
        ],
      },
    ],
  },
  {
    id: 'pediatria',
    label: 'Pediatria',
    children: [
      {
        id: 'neo',
        label: 'Neonatologia',
        children: [
          { id: 'rn', label: 'Reanimação neonatal' },
        ],
      },
    ],
  },
]

function tree(modelValue: string[] = [], props: Record<string, unknown> = {}) {
  const w = mount(MCheckboxTree, {
    props: {
      items,
      modelValue,
      'onUpdate:modelValue': (v: string[]) => w.setProps({ modelValue: v }),
      ...props,
    },
  })
  return w
}

function input(w: ReturnType<typeof mount>, id: string) {
  return w.get(`input[data-tree-id="${id}"]`).element as HTMLInputElement
}

function state(w: ReturnType<typeof mount>, id: string) {
  const el = input(w, id)
  return el.indeterminate
    ? 'partial'
    : el.checked ? 'checked' : 'unchecked'
}

describe('tree helpers', () => {
  it('leafIds devolve as folhas na ordem da árvore', () => {
    expect(items.flatMap(leafIds)).toEqual([
      'ic',
      'arritmias',
      'asma',
      'dpoc',
      'rn',
    ])
    expect(leafIds({ id: 'x', label: 'x' })).toEqual(['x'])
  })

  it('stateOf: todas, algumas ou nenhuma', () => {
    expect(stateOf(['a', 'b'], new Set(['a', 'b']))).toBe('checked')
    expect(stateOf(['a', 'b'], new Set(['a']))).toBe('partial')
    expect(stateOf(['a', 'b'], new Set())).toBe('unchecked')
  })

  it('toggleLeaves ordena pela árvore e preserva ids desconhecidos', () => {
    expect(toggleLeaves(['externo', 'dpoc'], items, ['ic'], true)).toEqual(['ic', 'dpoc', 'externo'])
    expect(toggleLeaves(['ic', 'dpoc'], items, ['ic', 'arritmias'], false)).toEqual(['dpoc'])
  })
})

describe('mCheckboxTree', () => {
  it('renderiza todos os níveis como lista aninhada', () => {
    const w = tree()
    expect(w.findAll('label').map(l => l.text())).toEqual([
      'Clínica médica',
      'Cardiologia',
      'Insuficiência cardíaca',
      'Arritmias',
      'Pneumologia',
      'Asma',
      'DPOC',
      'Pediatria',
      'Neonatologia',
      'Reanimação neonatal',
    ])
    expect(w.findAll('ul')).toHaveLength(6)
  })

  it('deriva marcado/parcial/desmarcado das folhas do v-model', () => {
    const w = tree(['ic', 'arritmias', 'asma'])
    expect(state(w, 'cardio')).toBe('checked')
    expect(state(w, 'pneumo')).toBe('partial')
    expect(state(w, 'clinica')).toBe('partial')
    expect(state(w, 'pediatria')).toBe('unchecked')
    expect(state(w, 'dpoc')).toBe('unchecked')
  })

  it('marcar uma folha emite os ids das folhas marcadas', async () => {
    const w = tree(['ic'])
    await w.get('input[data-tree-id="asma"]').setValue(true)
    expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual([
      ['ic', 'asma'],
    ])
  })

  it('marcar um nível marca todas as folhas abaixo dele', async () => {
    const w = tree()
    await w.get('input[data-tree-id="clinica"]').setValue(true)
    expect(w.props('modelValue')).toEqual(['ic', 'arritmias', 'asma', 'dpoc'])
    expect(state(w, 'clinica')).toBe('checked')
    expect(state(w, 'pneumo')).toBe('checked')
  })

  it('clicar num nível parcial marca tudo abaixo dele', async () => {
    const w = tree(['asma'])
    expect(state(w, 'pneumo')).toBe('partial')
    await w.get('input[data-tree-id="pneumo"]').setValue(true)
    expect(w.props('modelValue')).toEqual(['asma', 'dpoc'])
    expect(state(w, 'pneumo')).toBe('checked')
  })

  it('desmarcar um nível desmarca as folhas abaixo dele', async () => {
    const w = tree(['ic', 'arritmias', 'rn'])
    await w.get('input[data-tree-id="cardio"]').setValue(false)
    expect(w.props('modelValue')).toEqual(['rn'])
  })

  it('all-label: checkbox de topo que marca e desmarca tudo', async () => {
    const w = tree(['ic'], { allLabel: 'Todas as áreas' })
    expect(w.findAll('label')[0].text()).toBe('Todas as áreas')
    expect(state(w, '__all__')).toBe('partial')
    await w.get('input[data-tree-id="__all__"]').setValue(true)
    expect(w.props('modelValue')).toEqual([
      'ic',
      'arritmias',
      'asma',
      'dpoc',
      'rn',
    ])
    expect(state(w, '__all__')).toBe('checked')
    await w.get('input[data-tree-id="__all__"]').setValue(false)
    expect(w.props('modelValue')).toEqual([])
  })

  it('não altera o objeto items', async () => {
    const snapshot = JSON.stringify(items)
    const w = tree()
    await w.get('input[data-tree-id="clinica"]').setValue(true)
    expect(JSON.stringify(items)).toBe(snapshot)
  })

  it('preserva ids que não pertencem à árvore', async () => {
    const w = tree(['outro-filtro'])
    await w.get('input[data-tree-id="rn"]').setValue(true)
    expect(w.props('modelValue')).toEqual(['rn', 'outro-filtro'])
  })

  it('disabled desabilita todos os checkboxes', () => {
    const w = tree([], { disabled: true, allLabel: 'Todas' })
    expect(w.findAll('input').every(i => (i.element as HTMLInputElement).disabled)).toBe(true)
  })
})
