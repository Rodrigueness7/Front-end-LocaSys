import { test } from 'node:test'
import assert from 'node:assert/strict'
import SortItem from '../src/utils/sortItem.js'
import changeProperty from '../src/utils/changeProperty.js'

test('ordena pelo campo sem diferenciar maiúsculas de minúsculas', () => {
    const items = [{ name: 'beta' }, { name: 'Alfa' }, { name: 'GAMA' }]
    assert.deepEqual(SortItem(items, 'name').map(item => item.name), ['Alfa', 'beta', 'GAMA'])
    assert.deepEqual(SortItem([], 'name'), [])
})

test('copia para o item um valor que está dentro de outro objeto', () => {
    const item = { Sector: { sector: 'TI' } }
    changeProperty(item, 'Sector', 'nomeSetor', 'sector')
    assert.equal(item.nomeSetor, 'TI')
})
