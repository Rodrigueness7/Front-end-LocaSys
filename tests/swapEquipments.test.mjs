import { test } from 'node:test'
import assert from 'node:assert/strict'
import swapEquipments from '../src/utils/swapEquipments.js'

const equipment = (id, place) => ({
    idEquipment: id, codProd: id * 100, equipment: `E${id}`, value: id, entryDate: '2026-01-01', returnDate: null,
    TypeEquipment: { idTypeEquipment: 1 }, Supplier: { idSupplier: 1 }, ...place
})
const active = equipment(1, { Branch: { idBranch: 1 }, User: { idUser: 5 }, Sector: { idSector: 2 }, Situation: { idSituation: 1 } })
const reserve = equipment(2, { Branch: { idBranch: 20 }, User: null, Sector: null, Situation: { idSituation: 4 } })
const place = ({ idEquipment, idBranch, idUser, idSector }) => [idEquipment, idBranch, idUser, idSector]

test('troca filial, usuário e setor nos equipamentos e no histórico', () => {
    const { updates, histories } = swapEquipments(active, reserve)
    const expected = [[1, 20, null, null], [2, 1, 5, 2]]
    assert.deepEqual(updates.map(place), expected)
    assert.deepEqual(histories.map(place), expected)
})

test('troca a situação e mantém código, nome e valor de cada equipamento', () => {
    const { updates } = swapEquipments(active, reserve)
    assert.deepEqual(updates.map(item => [item.codProd, item.equipment, item.value, item.idSituation]), [[100, 'E1', 1, 4], [200, 'E2', 2, 1]])
})
