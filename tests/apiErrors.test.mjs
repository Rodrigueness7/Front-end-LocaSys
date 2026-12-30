import { test } from 'node:test'
import assert from 'node:assert/strict'
import translateError from '../src/utils/apiErrors.js'
import { formatMoney, parseMoney } from '../src/utils/money.js'

test('traduz as mensagens conhecidas e mantém as outras', () => {
    assert.equal(translateError('Sector already exist'), 'Este setor já está cadastrado nessa filial')
    assert.equal(translateError('Exist already profile registered: (Gestor) '), 'Já existe um cadastro igual: Gestor')
    assert.equal(translateError('Usuário sem permissão'), 'Usuário sem permissão')
    assert.equal(translateError(undefined), 'Não foi possível salvar')
})

test('valor em reais vai e volta igual', () => {
    assert.equal(parseMoney('1.234,56'), 1234.56)
    assert.equal(parseMoney('11,5'), 11.5)
    assert.equal(parseMoney(formatMoney(1234.5)), 1234.5)
})
