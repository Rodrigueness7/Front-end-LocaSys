import { test } from 'node:test'
import assert from 'node:assert/strict'
import { historyAt, rentalOfPeriod, rentalReport } from '../src/utils/rentalReport.js'

const CENTRO = { branch: 'Centro', headquarter: 'M1' }
const NORTE = { branch: 'Norte', headquarter: 'M1' }
const JAN = { initPeriod: '2026-01-01', finishPeriod: '2026-01-31' }
const FEV = { initPeriod: '2026-02-01', finishPeriod: '2026-02-28' }

let id = 0
const rental = (codProd, value, period, Branch = CENTRO) => ({
    idEquipmentRental: ++id, codProd, value, description: 'Notebook', init: null, finish: null,
    initPeriod: `${period.initPeriod}T00:00:00.000Z`, finishPeriod: `${period.finishPeriod}T00:00:00.000Z`, Branch
})
const history = (codProd, value, changes = {}) => ({
    idEquipmentHistory: ++id, reason: null, value, Equipment: { idEquipment: codProd, codProd, equipment: 'Dell' },
    entryDate: '2025-06-01T00:00:00.000Z', returnDate: null, createdAt: '2025-06-01T15:00:00.000Z',
    User: { username: 'bia' }, Sector: { sector: 'TI' }, Branch: CENTRO, ...changes
})
const report = (equipmentRental, equipmentHistory, period, isSelectedPlace = (place) => place.branch === 'Centro') =>
    rentalReport({ equipmentRental, equipmentHistory, ...period, isSelectedPlace })
const codes = (rows) => rows.map(row => row.codProd)
const summary = (data) => [codes(data.equalValue), codes(data.divergentValue), codes(data.divergentLocal), codes(data.divergentRental)]

test('usa só a planilha do mês pesquisado, e não as importadas antes', () => {
    const rentals = [rental(100, 10, JAN), rental(200, 20, JAN), rental(300, 30, JAN), rental(100, 15, FEV), rental(200, 20, FEV)]
    const histories = [history(100, 15), history(200, 20), history(300, 30)]

    assert.deepEqual(summary(report(rentals, histories, FEV)), [[100, 200], [], [300], []])
    assert.deepEqual(summary(report(rentals, histories, JAN)), [[200, 300], [100], [], []])
    assert.equal(report(rentals, histories, JAN).divergentValue[0].valueKm, 10)
})

test('compara com o valor que estava no sistema naquele mês', () => {
    const rentals = [rental(100, 10, JAN), rental(100, 15, FEV)]
    const old = history(100, 10)

    // Sistema não atualizado: janeiro igual, fevereiro divergente
    assert.deepEqual(codes(report(rentals, [old], JAN).equalValue), [100])
    assert.deepEqual(codes(report(rentals, [old], FEV).divergentValue), [100])

    // Atualizado em fevereiro: os dois meses batem
    const updated = [old, history(100, 15, { createdAt: '2026-02-10T15:00:00.000Z' })]
    assert.deepEqual(codes(report(rentals, updated, JAN).equalValue), [100])
    assert.deepEqual(codes(report(rentals, updated, FEV).equalValue), [100])
})

test('equipamento cadastrado depois vale desde a data de entrada', () => {
    const late = history(100, 10, { entryDate: '2026-01-10T00:00:00.000Z', createdAt: '2026-03-05T15:00:00.000Z' })
    assert.deepEqual(codes(report([rental(100, 10, JAN)], [late], JAN).equalValue), [100])
    assert.deepEqual(historyAt([late], '2025-12-31'), [])
})

test('equipamento da planilha que está em outra filial aparece como divergente nas duas', () => {
    const rentals = [rental(100, 10, JAN), rental(200, 20, JAN, NORTE)]
    const histories = [history(100, 10, { Branch: NORTE }), history(200, 20, { Branch: NORTE })]

    const centro = report(rentals, histories, JAN)
    assert.deepEqual(centro.divergentRental.map(row => [row.codProd, row.branch, row.user]), [[100, 'Norte', 'bia']])
    assert.deepEqual(codes(report(rentals, histories, JAN, place => place.branch === 'Norte').divergentLocal), [100])

    // Pela matriz, as duas filiais são comparadas juntas
    assert.deepEqual(summary(report(rentals, histories, JAN, place => place.headquarter === 'M1')), [[100, 200], [], [], []])
})

test('transferência feita depois não muda a filial do mês anterior', () => {
    const moved = [history(100, 10), history(100, 10, { Branch: NORTE, createdAt: '2026-02-10T15:00:00.000Z' })]
    const rentals = [rental(100, 10, JAN), rental(100, 10, FEV)]
    assert.deepEqual(codes(report(rentals, moved, JAN).equalValue), [100])
    assert.deepEqual(codes(report(rentals, moved, FEV).divergentRental), [100])
})

test('devolução vale pela data informada, e inativo continua entrando', () => {
    const returned = [history(100, 10), history(100, 10, { returnDate: '2026-01-20T00:00:00.000Z', createdAt: '2026-03-02T15:00:00.000Z' })]
    const inactive = history(200, 20, { User: null, Sector: null })
    const rentals = [rental(300, 1, JAN), rental(300, 1, FEV)]

    assert.deepEqual(codes(report(rentals, [...returned, inactive], JAN).divergentLocal), [100, 200])
    assert.deepEqual(codes(report(rentals, [...returned, inactive], FEV).divergentLocal), [200])
})

test('reativação com a data de entrada antiga não vale antes da devolução', () => {
    const items = [
        history(100, 10),
        history(100, 10, { returnDate: '2025-12-10T00:00:00.000Z', createdAt: '2025-12-10T15:00:00.000Z' }),
        history(100, 10, { reason: 'Equipamento Reativado', createdAt: '2026-02-10T15:00:00.000Z' })
    ]
    const rentals = [rental(300, 1, JAN), rental(300, 1, FEV)]
    assert.deepEqual(codes(report(rentals, items, JAN).divergentLocal), [])
    assert.deepEqual(codes(report(rentals, items, FEV).divergentLocal), [100])
})

test('prefere a planilha com o período igual; sem ela, a mais recente dentro do período', () => {
    const rentals = [rental(1, 1, FEV), rental(2, 1, JAN)]
    const isSelectedPlace = () => true
    assert.deepEqual(codes(rentalOfPeriod(rentals, { ...JAN, finishPeriod: '2026-02-28', isSelectedPlace })), [1])
    assert.deepEqual(codes(rentalOfPeriod(rentals, { ...JAN, isSelectedPlace })), [2])
    assert.equal(report(rentals, [], { initPeriod: '2026-05-01', finishPeriod: '2026-05-31' }).hasRental, false)
})

test('no comparativo, quem não tem dados no sistema vem primeiro', () => {
    const data = report([rental(100, 10, JAN), rental(900, 5, JAN)], [history(100, 12)], JAN)
    assert.deepEqual(data.comparative.map(row => [row.codProd, row.valueKm, row.value]), [[900, 5, ''], [100, 10, 12]])
})
