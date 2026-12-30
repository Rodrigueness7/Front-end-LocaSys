import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countBy, equipmentsByBranch, importStatus, inCirculation, inSituation, listOrNull, rentalAlerts, totalValue, withCompany } from '../src/utils/summary.js'

const equipment = (situation, branch, value, more = {}) => ({ Situation: { situation }, Branch: { branch }, value, returnDate: null, deletedAt: null, ...more })
const equipments = [
    equipment('Ativo', 'Centro', '10.10'),
    equipment('Ativo', 'Norte', '20.20'),
    equipment('Reserva', 'Norte', '5.00'),
    equipment('Inativo', 'Centro', '1.00'),
    equipment('Devolvido', 'Centro', '100.00', { returnDate: '2026-01-01' }),
    equipment('Ativo', 'Centro', '100.00', { deletedAt: '2026-01-01' })
]

test('devolvido e deletado não contam, e inativo só fica fora do que está em circulação', () => {
    assert.equal(withCompany(equipments).length, 4)
    assert.equal(inCirculation(equipments).length, 3)
    assert.equal(inSituation(withCompany(equipments), 'Ativo').length, 2)
})

test('soma o aluguel do que ainda não foi devolvido, sem erro de centavos', () => {
    assert.equal(totalValue(withCompany(equipments)), 36.3)
    assert.equal(totalValue([]), 0)
})

test('quem não pode ver valores não recebe a soma', () => {
    assert.equal(totalValue([equipment('Ativo', 'Centro', undefined)]), '')
})

test('sem permissão para a lista, as contas ficam vazias em vez de zero', () => {
    const denied = listOrNull({ errorMessage: 'Usuário sem permissão' })
    assert.equal(denied, null)
    assert.equal(inCirculation(denied), null)
    assert.equal(totalValue(withCompany(denied)), '')
    assert.equal(countBy(denied, item => item.id)(1), '')
    assert.equal(countBy([{ id: 1 }, { id: 1 }], item => item.id)(1), 2)
    assert.equal(countBy([], item => item.id)(1), 0)
})

test('filiais da que tem mais equipamentos para a que tem menos', () => {
    assert.deepEqual(equipmentsByBranch(inCirculation(equipments)), [{ branch: 'Norte', total: 2 }, { branch: 'Centro', total: 1 }])
})

const rental = (idBranch, branch, initPeriod, finishPeriod, more = {}) => ({ Branch: { idBranch, branch }, initPeriod, finishPeriod, ...more })

test('diz o mês da planilha que falta importar', () => {
    const rentals = [rental(1, 'Centro', '2026-10-30', '2026-11-30'), rental(1, 'Centro', '2026-09-30', '2026-10-30'), rental(2, 'Norte', '2026-09-30', '2026-10-30')]
    const status = importStatus(rentals, '2026-12-29').map(({ branch, status, until }) => [branch, status, until])
    assert.deepEqual(status, [['Centro', 'Em dia', '30/11/2026'], ['Norte', 'Falta novembro', '30/10/2026']])
})

test('avisa só o que tem algo para conferir na última planilha', () => {
    const rentals = [rental(1, 'Centro', '2026-10-30', '2026-11-30', { idEquipmentRental: 1, codProd: 10, description: 'Dell', value: '9.00', init: '2025-01-01', finish: null })]
    assert.deepEqual(rentalAlerts(importStatus(rentals, '2026-12-01'), rentals, []), [
        { branch: 'Centro', report: 'divergentRental', label: 'Cobrados, mas fora do sistema', total: 1 }
    ])
})
