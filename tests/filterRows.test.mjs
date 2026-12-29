import { test } from 'node:test'
import assert from 'node:assert/strict'
import { filterRows, optionsOf } from '../src/utils/filterRows.js'

const rows = [
    { id: 1, codigo: 90001, nome: 'Monitor LG', usuario: 'josé', filial: 'Centro', tipo: 'Monitor' },
    { id: 2, codigo: 90002, nome: 'Leitor Zebra', usuario: '', filial: 'Norte', tipo: 'Leitor' },
    { id: 3, codigo: null, nome: 'Monitor Dell', usuario: 'bia', filial: 'Norte', tipo: 'Monitor' }
]
const fields = ['codigo', 'nome', 'usuario']
const ids = (filters) => filterRows(rows, { fields, ...filters }).map(row => row.id)

test('sem filtro mostra tudo', () => {
    assert.deepEqual(ids({}), [1, 2, 3])
    assert.deepEqual(ids({ text: '   ', selected: { filial: [] } }), [1, 2, 3])
})

test('busca por parte do código, sem diferenciar acento nem maiúscula', () => {
    assert.deepEqual(ids({ text: '0002' }), [2])
    assert.deepEqual(ids({ text: 'JOSE' }), [1])
    assert.deepEqual(ids({ text: 'null' }), [])
})

test('as palavras podem estar em campos diferentes', () => {
    assert.deepEqual(ids({ text: 'bia monitor' }), [3])
    assert.deepEqual(ids({ text: 'bia leitor' }), [])
})

test('marca vários valores no mesmo campo e junta com os outros filtros', () => {
    assert.deepEqual(ids({ selected: { filial: ['Centro', 'Norte'], tipo: ['Monitor'] } }), [1, 3])
    assert.deepEqual(ids({ text: 'dell', selected: { filial: ['Centro'] } }), [])
})

test('as opções respeitam os outros filtros, mas mantêm o que já está marcado', () => {
    assert.deepEqual(optionsOf(rows, { filial: ['Centro'] }, 'tipo'), ['Monitor'])
    assert.deepEqual(optionsOf(rows, { filial: ['Centro'] }, 'filial'), ['Centro', 'Norte'])
    assert.deepEqual(optionsOf(rows, { filial: ['Centro'], tipo: ['Leitor'] }, 'tipo'), ['Leitor', 'Monitor'])
    assert.deepEqual(optionsOf(rows, {}, 'usuario'), ['bia', 'josé'])
})
