import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chargedDays, historyAt, rentalOfPeriod, rentalReport } from '../src/utils/rentalReport.js'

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
    assert.equal(report(rentals, histories, JAN).divergentValue[0].charged, 10)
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
    assert.deepEqual(codes(report([rental(100, 7, JAN)], [late], JAN).equalValue), [100])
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
    assert.deepEqual(data.comparative.map(row => [row.codProd, row.charged, row.value]), [[900, 5, ''], [100, 10, 12]])
})

test('compara com o valor proporcional de quem entrou ou saiu no mês, como na planilha da locadora', () => {
    const ABR = { initPeriod: '2026-03-30', finishPeriod: '2026-04-30' }
    const returned = (date) => ({ returnDate: `${date}T00:00:00.000Z`, createdAt: '2026-04-08T15:00:00.000Z' })
    const entered = (date) => ({ entryDate: `${date}T00:00:00.000Z` })
    const histories = [
        history(128330, 43.7), history(128330, 43.7, returned('2026-04-07')),
        history(128343, 43.7, entered('2026-04-07')),
        history(68342, 21.99), history(68342, 21.99, returned('2026-03-31')),
        history(129017, 43.7, entered('2026-03-24')),
        history(500, 43.7, entered('2026-04-07'))
    ]
    const rentals = [rental(128330, 8.74, ABR), rental(128343, 33.5, ABR), rental(68342, -0.73, ABR), rental(129017, 43.7, ABR), rental(500, 43.7, ABR)]
    const data = report(rentals, histories, ABR)

    assert.deepEqual(data.equalValue.map(row => [row.codProd, row.expected]), [[128330, 8.74], [128343, 33.5], [68342, -0.73], [129017, 43.7]])
    // Entrou no dia 7 e foi cobrado o mês cheio
    assert.deepEqual(data.divergentValue.map(row => [row.codProd, row.charged, row.expected]), [[500, 43.7, 33.5]])
})

test('confere o crédito de quem foi devolvido antes do período', () => {
    const histories = [history(100, 30), history(100, 30, { returnDate: '2026-01-26T00:00:00.000Z', createdAt: '2026-01-26T15:00:00.000Z' })]
    const period = { initPeriod: '2026-01-30', finishPeriod: '2026-03-02' }
    // 6 dias antes do primeiro dia cobrado (01/02)
    assert.deepEqual(codes(report([rental(100, -6, { ...period })], histories, period).equalValue), [100])
    assert.deepEqual(codes(report([rental(100, -9, { ...period })], histories, period).divergentValue), [100])
})

test('dias cobrados: entrada e devolução no mesmo mês e entrada no último dia', () => {
    assert.equal(chargedDays({ entryDate: '2026-04-07', returnDate: '2026-04-17' }, '2026-04-30'), 9)
    assert.equal(chargedDays({ entryDate: '2026-04-30', returnDate: null }, '2026-04-30'), 0)
    assert.equal(chargedDays({ entryDate: '2020-01-01', returnDate: null }, '2026-04-30'), 30)
})

test('devolvido antes do período e ainda cobrado aparece como cobrança errada, com esperado zero', () => {
    const histories = [
        history(600, 60), history(600, 60, { returnDate: '2026-01-20T00:00:00.000Z', createdAt: '2026-01-20T15:00:00.000Z' }),
        history(100, 10)
    ]
    const data = report([rental(600, 60, FEV), rental(100, 10, FEV), rental(900, 5, FEV)], histories, FEV)

    assert.deepEqual(data.divergentValue.map(row => [row.codProd, row.charged, row.expected, row.returnDate]), [[600, 60, 0, '20/01/2026']])
    // Toda linha da planilha está em um, e só um, dos três resultados
    assert.equal(data.comparative.length, data.equalValue.length + data.divergentValue.length + data.divergentRental.length)
})

test('cobrado a zero e fora do sistema vai para o fim da lista', () => {
    const rentals = [rental(1, 0, JAN), rental(100, 10, JAN), rental(2, 0, JAN), rental(3, 5, JAN)]
    const data = report(rentals, [history(100, 10)], JAN)
    assert.deepEqual(codes(data.divergentRental), [3, 1, 2])
    assert.deepEqual(codes(data.comparative), [3, 100, 1, 2])
})
