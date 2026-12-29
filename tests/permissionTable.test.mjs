import { test } from 'node:test'
import assert from 'node:assert/strict'
import { permissionRows, permissionState, togglePermission } from '../src/utils/permissionTable.js'

const item = (id, section, permission, allow = false) => ({ id, section, permission, allow })
const items = [item(1, 'log', 'Ler', true), item(2, 'equipment', 'Atualizar'), item(3, 'equipment', 'Ler'), item(4, 'equipment', 'Valor', true), item(5, 'novaTela', 'Ler')]

test('uma linha por tela, na ordem do menu, com a permissão especial separada', () => {
    const rows = permissionRows(items)
    assert.deepEqual(rows.map(row => row.name), ['Equipamentos', 'Log', 'novaTela'])
    assert.deepEqual(rows[0].actions, ['Ler', null, 'Atualizar', null])
    assert.deepEqual(rows[0].special, { action: 'Valor', name: 'Ver valores' })
    assert.equal(rows[1].special, undefined)
})

test('permissão gravada duas vezes vira uma só, e vale a primeira', () => {
    const state = permissionState([item(1, 'log', 'Ler', false), item(9, 'log', 'Ler', true)])
    assert.deepEqual(state, { 'log:Ler': false })
})

test('marcar Editar marca Ver, e Ver não desmarca enquanto Editar estiver marcado', () => {
    const state = togglePermission(permissionState(items), 'equipment', 'Atualizar', true)
    assert.equal(state['equipment:Ler'], true)
    assert.equal(togglePermission(state, 'equipment', 'Ler', false), state)
    assert.equal(togglePermission(state, 'equipment', 'Atualizar', false)['equipment:Ler'], true)
})
