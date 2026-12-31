import { test } from 'node:test'
import assert from 'node:assert/strict'
import { visibleItems, visibleTabs } from '../src/components/menuItems.js'

const names = (items) => items.map(item => item.name)
const active = (items) => names(items.filter(item => item.isActive))

test('o menu mostra só o que a pessoa pode abrir', () => {
    assert.deepEqual(names(visibleItems([], '/')), ['Início'])
    assert.deepEqual(names(visibleItems([1, 35], '/')), ['Início', 'Equipamentos', 'Log'])
})

test('Cadastros abre a primeira aba permitida', () => {
    assert.equal(visibleItems([19, 48], '/').find(item => item.name === 'Cadastros').href, '/sector')
    assert.deepEqual(names(visibleTabs([19, 48], '/sector')), ['Setores', 'Tipos de equipamento'])
})

test('marca o item e a aba da tela aberta, inclusive ao criar ou editar', () => {
    const all = [1, 6, 10, 15, 19, 31, 35, 44, 48]
    assert.deepEqual(active(visibleItems(all, '/')), ['Início'])
    assert.deepEqual(active(visibleItems(all, '/supplier/updateSupplier/3')), ['Cadastros'])
    assert.deepEqual(active(visibleItems(all, '/profile')), ['Usuários'])
    assert.deepEqual(active(visibleTabs(all, '/profile')), ['Perfis'])
    assert.deepEqual(visibleTabs(all, '/equipment'), [])
})

test('Financeiro só com a permissão das planilhas abre a Conferência, e com todas abre o Resumo', () => {
    const financial = (permission) => visibleItems(permission, '/').find(item => item.name === 'Financeiro')
    assert.equal(financial([31]).href, '/reportComparative')
    assert.deepEqual(names(visibleTabs([31], '/reportComparative')), ['Conferência'])
    assert.equal(financial([1, 5, 27, 31]).href, '/financial/summary')
    assert.equal(financial([1, 5, 27]), undefined)
    assert.deepEqual(active(visibleTabs([1, 5, 27, 31], '/financial/costs')), ['Custos'])
})
