import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enabledChoice, equipmentLabel, selectedRows, transferData } from '../src/utils/batchTransfer.js'

const current = { Branch: { idBranch: 1 }, User: { idUser: 5 }, Sector: { idSector: 2 }, TypeEquipment: { idTypeEquipment: 1 }, Situation: { idSituation: 1 } }
const nothing = { idBranch: null, idUser: null, idSector: null, idTypeEquipment: null, idSituation: null }

test('mostra todos os marcados, na ordem em que foram marcados', () => {
    assert.deepEqual(selectedRows([3, 1], [{ id: 1 }, { id: 2 }, { id: 3 }]), [{ id: 3 }, { id: 1 }])
})

test('equipamento sem código aparece pelo nome', () => {
    assert.equal(equipmentLabel({ 'Código': 100, 'Equipamento': 'Dell' }), 100)
    assert.equal(equipmentLabel({ 'Código': null, 'Equipamento': 'Dell' }), 'Dell (sem código)')
})

test('campo bloqueado não é gravado, mesmo escolhido antes', () => {
    const choice = { idBranch: 1, idUser: 6, idSector: 3, idTypeEquipment: null, idSituation: 3 }
    const data = transferData(current, enabledChoice(choice, true))
    assert.deepEqual([data.idUser, data.idSector, data.idSituation], [5, 2, 3])
    assert.equal(transferData(current, enabledChoice(choice, false)).idUser, 6)
})

test('mudar só o tipo mantém filial, usuário, setor e situação', () => {
    assert.deepEqual(transferData(current, { ...nothing, idTypeEquipment: 9 }), { idBranch: 1, idUser: 5, idSector: 2, idTypeEquipment: 9, idSituation: 1 })
})

test('com usuário e setor fica Ativo, e na Reserva fica sem os dois', () => {
    assert.equal(transferData({ ...current, Situation: { idSituation: 4 } }, { ...nothing, idUser: 6, idSector: 3 }).idSituation, 1)
    const reserve = transferData(current, { ...nothing, idSituation: 4 })
    assert.deepEqual([reserve.idUser, reserve.idSector], [null, null])
})
