import { test } from 'node:test'
import assert from 'node:assert/strict'
import { onlySectorOf, sectorOptions, userOptions } from '../src/utils/equipmentPlace.js'

const sectors = [
    { idSector: 1, sector: 'TI', Branch: { idBranch: 1 } },
    { idSector: 2, sector: 'Checkout', Branch: { idBranch: 1 } },
    { idSector: 3, sector: 'TI', Branch: { idBranch: 2 } }
]
const users = [{ idUser: 5, username: 'davi' }, { idUser: 6, username: 'bia' }]
const usersSectors = [{ idUser: 5, idSector: 1 }, { idUser: 6, idSector: 1 }, { idUser: 6, idSector: 2 }, { idUser: 9, idSector: 1 }]
const data = { users, sectors, usersSectors, idBranch: 1 }
const names = (options) => options.map(item => item.name)

test('mostra só os setores da filial', () => {
    assert.deepEqual(sectorOptions(sectors, 1).map(item => item.id), [2, 1])
    assert.deepEqual(sectorOptions(sectors, 2).map(item => item.id), [3])
})

test('mostra os usuários do setor ou, sem setor, os da filial, e nunca os deletados', () => {
    assert.deepEqual(names(userOptions({ ...data, idSector: 2 })), ['bia'])
    assert.deepEqual(names(userOptions({ ...data, idSector: null })), ['bia', 'davi'])
})

test('o que está gravado continua na lista mesmo sem combinar', () => {
    assert.deepEqual(names(sectorOptions(sectors, 2, { id: 2, name: 'Checkout' })), ['Checkout', 'TI'])
    assert.deepEqual(names(userOptions({ ...data, idSector: 2 }, { id: 9, name: 'saiu' })), ['saiu', 'bia'])
    assert.equal(userOptions({ ...data, idSector: 2 }, { id: 6, name: 'bia' }).length, 1)
})

test('preenche o setor só quando o usuário tem um na filial', () => {
    assert.equal(onlySectorOf(data, 5), 1)
    assert.equal(onlySectorOf(data, 6), null)
    assert.equal(onlySectorOf({ ...data, idBranch: 2 }, 5), null)
})
