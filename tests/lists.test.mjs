import { test } from 'node:test'
import assert from 'node:assert/strict'
import SortItem from '../src/utils/sortItem.js'

test('ordena pelo campo sem diferenciar maiúsculas de minúsculas', () => {
    const items = [{ name: 'beta' }, { name: 'Alfa' }, { name: 'GAMA' }]
    assert.deepEqual(SortItem(items, 'name').map(item => item.name), ['Alfa', 'beta', 'GAMA'])
    assert.deepEqual(SortItem([], 'name'), [])
})
