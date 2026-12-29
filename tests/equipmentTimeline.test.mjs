import { test } from 'node:test'
import assert from 'node:assert/strict'
import equipmentTimeline from '../src/utils/equipmentTimeline.js'

const record = (id, username, sector, createdAt, more = {}) => ({
    idEquipmentHistory: id, reason: null, entryDate: '2025-11-03T00:00:00.000Z', returnDate: null, createdAt: `${createdAt}T15:00:00.000Z`,
    User: username ? { username } : null, Sector: sector ? { sector } : null, Branch: { branch: 'Centro' }, ...more
})
const show = (steps) => steps.map(({ user, isReturn, start, end }) => [isReturn ? 'devolvido' : user, start, end])

test('mostra do mais recente para o mais antigo, com início e fim de cada um', () => {
    const history = [record(2, 'rafael', 'Compras', '2026-03-03'), record(1, null, null, '2025-11-03'), record(3, 'carla', 'Checkout', '2026-12-15')]
    assert.deepEqual(show(equipmentTimeline(history)), [['carla', '2026-12-15', null], ['rafael', '2026-03-03', '2026-12-15'], ['', '2025-11-03', '2026-03-03']])
})

test('alteração que não muda de lugar não vira outra linha', () => {
    const history = [record(1, 'carla', 'Checkout', '2025-11-03'), record(2, 'carla', 'Checkout', '2026-02-01')]
    assert.deepEqual(show(equipmentTimeline(history)), [['carla', '2025-11-03', null]])
})

test('mostra a devolução com o motivo e a volta depois dela', () => {
    const history = [
        record(1, 'carla', 'Checkout', '2025-11-03'),
        record(2, 'carla', 'Checkout', '2026-05-12', { returnDate: '2026-05-10T00:00:00.000Z', reason: 'Quebrado' }),
        record(3, null, null, '2026-06-02', { reason: 'Equipamento Reativado', entryDate: '2026-06-01T00:00:00.000Z' })
    ]
    const steps = equipmentTimeline(history)
    assert.deepEqual(show(steps), [['', '2026-06-01', null], ['devolvido', '2026-05-10', '2026-06-01'], ['carla', '2025-11-03', '2026-05-10']])
    assert.equal(steps[1].reason, 'Quebrado')
})

test('sem histórico, a lista fica vazia, e só com a devolução mostra quem estava com ele', () => {
    assert.deepEqual(equipmentTimeline([]), [])
    const returned = [record(1, 'carla', 'Checkout', '2026-05-12', { returnDate: '2026-05-10T00:00:00.000Z' })]
    assert.deepEqual(show(equipmentTimeline(returned)), [['devolvido', '2026-05-10', null], ['carla', '2025-11-03', '2026-05-10']])
})
