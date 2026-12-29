import { test } from 'node:test'
import assert from 'node:assert/strict'
import { importedPeriods, isNextMissing, lastPeriodByBranch, nextPeriod, periodLabel } from '../src/utils/importedPeriods.js'

const line = (idBranch, branch, initPeriod, finishPeriod) => ({
    Branch: { idBranch, branch }, initPeriod: `${initPeriod}T00:00:00.000Z`, finishPeriod: `${finishPeriod}T00:00:00.000Z`
})
// Fevereiro foi importado depois de março
const lines = [
    line(1, 'Norte', '2026-02-28', '2026-03-30'), line(1, 'Norte', '2026-02-28', '2026-03-30'),
    line(1, 'Norte', '2026-01-30', '2026-02-28'), line(2, 'Centro', '2026-01-30', '2026-02-28')
]

test('junta as linhas da mesma planilha e mostra a mais recente primeiro', () => {
    assert.deepEqual(importedPeriods(lines).map(item => [item.branch, item.finishPeriod, item.total]),
        [['Norte', '2026-03-30', 2], ['Centro', '2026-02-28', 1], ['Norte', '2026-02-28', 1]])
    assert.deepEqual(importedPeriods([]), [])
})

test('a última de cada filial é a do período mais recente, e não a importada por último', () => {
    const last = lastPeriodByBranch(importedPeriods(lines))
    assert.deepEqual(last.map(item => [item.branch, periodLabel(item)]), [['Centro', '30/01/2026 a 28/02/2026'], ['Norte', '28/02/2026 a 30/03/2026']])
})

test('avisa que falta importar 30 dias depois do fim da planilha', () => {
    assert.equal(isNextMissing('2026-04-30', '2026-05-29'), false)
    assert.equal(isNextMissing('2026-04-30', '2026-05-30'), true)
})

test('sugere o mês seguinte ao último importado, inclusive em fevereiro e na virada do ano', () => {
    const next = (initPeriod, finishPeriod) => periodLabel(nextPeriod({ initPeriod, finishPeriod }))
    assert.equal(next('2026-03-30', '2026-04-30'), '30/04/2026 a 30/05/2026')
    assert.equal(next('2025-12-30', '2026-01-30'), '30/01/2026 a 28/02/2026')
    assert.equal(next('2026-01-30', '2026-02-28'), '28/02/2026 a 30/03/2026')
    assert.equal(next('2026-11-30', '2026-12-30'), '30/12/2026 a 30/01/2027')
})
