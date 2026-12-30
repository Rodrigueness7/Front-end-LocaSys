import { test } from 'node:test'
import assert from 'node:assert/strict'
import findReplacement from '../src/utils/replacement.js'

const equipment = (idEquipment, codProd, more = {}) => ({ idEquipment, codProd, User: null, returnDate: null, deletedAt: null, Situation: { situation: 'Reserva' }, ...more })
const current = equipment(1, 100, { User: { username: 'bia' }, Situation: { situation: 'Ativo' } })
const equipments = [
    current,
    equipment(2, 200),
    equipment(3, 300, { User: { username: 'davi' }, Situation: { situation: 'Ativo' } }),
    equipment(4, 400, { returnDate: '2026-01-01', Situation: { situation: 'Devolvido' } }),
    equipment(5, 500, { deletedAt: '2026-01-01' }),
    equipment(6, null)
]
const find = (code) => findReplacement(current, code, equipments)

test('equipamento sem usuário pode ser o substituto', () => {
    assert.deepEqual(find(' 200 '), { found: equipments[1] })
})

test('equipamento com usuário mostra os dados, mas fica travado', () => {
    const { found, reason } = find('300')
    assert.equal(found.idEquipment, 3)
    assert.match(reason, /com o usuário davi/)
})

test('devolvido e deletado também ficam travados', () => {
    assert.match(find('400').reason, /devolvido/)
    assert.match(find('500').reason, /deletado/)
})

test('código vazio não avisa nada, e código errado ou do próprio equipamento avisa', () => {
    assert.deepEqual(find(''), {})
    assert.equal(find('null').found, undefined)
    assert.match(find('20').reason, /Nenhum/)
    assert.match(find('100').reason, /mesmo/)
})
