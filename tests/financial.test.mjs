import { test } from 'node:test'
import assert from 'node:assert/strict'
import { byReason, changeText, chargedByBranch, costsAt, costsBy, currentCosts, disputeText, idleCosts, missingBranches, monthLines, monthName, rentalMonths, totalsOf } from '../src/utils/financial.js'

const branches = { Centro: 1, Norte: 2 }
const NOV = ['2026-10-31', '2026-11-30']
let id = 0
const rental = (codProd, value, branch = 'Centro', [init, finish] = NOV) => ({
    idEquipmentRental: ++id, codProd, value, description: 'Monitor', init: null, finish: null,
    initPeriod: `${init}T00:00:00.000Z`, finishPeriod: `${finish}T00:00:00.000Z`, Branch: { idBranch: branches[branch], branch }
})
const history = (codProd, value, branch = 'Centro', more = {}) => ({
    idEquipmentHistory: ++id, reason: null, value, Equipment: { idEquipment: codProd, codProd, equipment: 'Monitor' },
    entryDate: '2025-01-01T00:00:00.000Z', returnDate: null, createdAt: '2025-01-01T15:00:00.000Z', User: null, Sector: { sector: 'TI' }, Branch: { branch }, ...more
})
const linesOf = (rentals, histories) => monthLines(rentalMonths(rentals)[0], rentals, histories)
const show = (lines) => lines.map(({ codProd, branch, reason, charged, correct, difference }) => [codProd, branch, reason, charged, correct, difference])

test('cada planilha fica no mês em que termina, com a última de cada filial', () => {
    const months = rentalMonths([rental(1, 1), rental(1, 1, 'Centro', ['2026-09-30', '2026-10-30']), rental(1, 1, 'Centro', ['2026-10-31', '2026-11-15']), rental(1, 1, 'Norte', ['2026-09-30', '2026-10-30'])])
    assert.deepEqual(months.map(item => [item.month, item.sheets.length]), [['2026-11', 1], ['2026-10', 2]])
    assert.equal(months[0].sheets[0].finishPeriod, '2026-11-30')
    assert.deepEqual(missingBranches(months, '2026-11'), ['Norte'])
    assert.deepEqual(missingBranches(months, '2026-10'), [])
    assert.equal(monthName('2026-11'), 'Novembro de 2026')
})

test('separa os motivos e a soma bate com a diferença', () => {
    const lines = linesOf(
        [rental(1, 10), rental(2, 14), rental(3, 5), rental(4, 8), rental(9, 0)],
        [history(1, 10), history(2, 10), history(5, 7), history(4, 8), history(4, 8, 'Centro', { returnDate: '2026-09-10T00:00:00.000Z' })]
    )
    assert.deepEqual(show(lines), [
        [1, 'Centro', '', 10, 10, 0],
        [2, 'Centro', 'Valor diferente', 14, 10, 4],
        [4, 'Centro', 'Já devolvido', 8, 0, 8],
        [3, 'Centro', 'Fora do sistema', 5, 0, 5],
        [5, 'Centro', 'Não cobrado', 0, 7, -7]
    ])
    assert.deepEqual(totalsOf(lines), { charged: 37, expected: 27, difference: 10, equipments: 3, disputes: 4, over: 17, under: 7 })
    assert.deepEqual(byReason(lines).map(item => [item.reason, item.total, item.difference]), [['Já devolvido', 1, 8], ['Não cobrado', 1, -7], ['Fora do sistema', 1, 5], ['Valor diferente', 1, 4]])
})

test('cobrado em uma filial e cadastrado em outra conta uma vez só', () => {
    assert.deepEqual(show(linesOf([rental(1, 12), rental(2, 5, 'Norte')], [history(1, 10, 'Norte'), history(2, 5, 'Norte')])), [
        [1, 'Centro', 'Outra filial', 12, 10, 2],
        [2, 'Norte', '', 5, 5, 0]
    ])
    // A outra filial ainda não tem planilha no mês
    assert.deepEqual(show(linesOf([rental(1, 12)], [history(1, 10, 'Norte')])), [[1, 'Centro', 'Outra filial', 12, 10, 2]])
})

test('sem nada errado, os totais não ficam negativos', () => {
    const { over, under, disputes, difference } = totalsOf(linesOf([rental(1, 10)], [history(1, 10)]))
    assert.ok(Object.is(under, 0) && Object.is(over, 0) && disputes === 0 && difference === 0)
})

const equipment = (idEquipment, value, situation, branch, sector, more = {}) => ({
    idEquipment, value, Situation: { situation }, Branch: { branch }, Sector: sector ? { sector } : null,
    TypeEquipment: { typeEquipment: 'Monitor' }, Supplier: { supplier: 'Locadora' }, returnDate: null, deletedAt: null, ...more
})

test('custo de hoje por grupo, com o que está parado', () => {
    const equipments = [
        equipment(1, '10.10', 'Ativo', 'Centro', 'TI'), equipment(2, '20.20', 'Ativo', 'Norte', 'TI'), equipment(3, '9.70', 'Reserva', 'Centro'),
        equipment(4, '5.00', 'Inativo', 'Norte'), equipment(5, '99', 'Devolvido', 'Norte', null, { returnDate: '2026-01-01' })
    ]
    const rows = costsBy(currentCosts(equipments), 'Filial')
    assert.deepEqual(rows.map(({ name, equipments, cost, idle }) => [name, equipments, cost, idle]), [['Norte', 2, 25.2, 5], ['Centro', 2, 19.8, 9.7]])
    assert.equal(Math.round(rows.reduce((total, row) => total + row.share, 0)), 100)
    // O mesmo nome de setor em filiais diferentes não se mistura
    assert.deepEqual(costsBy(currentCosts(equipments), 'Setor').map(({ name, detail }) => [name, detail]), [['TI', 'Norte'], ['TI', 'Centro'], ['Sem setor', 'Centro'], ['Sem setor', 'Norte']])
    assert.deepEqual(idleCosts(equipments), [{ situation: 'Reserva', total: 1, cost: 9.7 }, { situation: 'Inativo', total: 1, cost: 5 }])
    assert.deepEqual(costsBy([], 'Filial'), [])
})

test('custo de um mês passado usa o valor e o lugar daquela época', () => {
    const equipments = [equipment(1, '20', 'Ativo', 'Norte', 'TI'), equipment(2, '7', 'Ativo', 'Norte', 'TI', { deletedAt: '2026-01-05T10:00:00.000Z' })]
    const histories = [history(1, 10), history(1, 20, 'Norte', { createdAt: '2026-06-10T15:00:00.000Z' }), history(2, 7)]
    const show = (month) => costsBy(costsAt(month, equipments, histories), 'Filial').map(({ name, cost }) => [name, cost])
    assert.deepEqual(show('2026-05'), [['Centro', 10]])
    assert.deepEqual(show('2026-06'), [['Norte', 20]])
})

test('textos do resumo', () => {
    const months = [{ month: '2026-10', charged: 100 }, { month: '2026-11', charged: 101.7 }, { month: '2026-12', charged: 101.7 }]
    assert.equal(changeText(months, '2026-10'), 'Sem mês anterior para comparar')
    assert.equal(changeText(months, '2026-11'), '1,7% a mais que em outubro')
    assert.equal(changeText(months, '2026-12'), 'Igual a novembro')
    assert.equal(disputeText({ over: 1234.5, under: 7 }), 'R$ 1.234,50 a mais e R$ 7,00 a menos')
    assert.equal(disputeText({ over: 0, under: 0 }), 'Nenhum valor a corrigir')
    assert.deepEqual(chargedByBranch([{ branch: 'A', charged: 1 }, { branch: 'B', charged: 5 }, { branch: 'A', charged: 2 }, { branch: 'C', charged: 0 }]), [{ branch: 'B', charged: 5 }, { branch: 'A', charged: 3 }])
})
