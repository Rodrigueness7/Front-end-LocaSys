import { test } from 'node:test'
import assert from 'node:assert/strict'
import logCode from '../src/utils/logCode.js'

test('pega o código do equipamento em qualquer ação', () => {
    assert.equal(logCode('Transferido Código 90001'), '90001')
    assert.equal(logCode('Devolvido Código 5'), '5')
    assert.equal(logCode('Devolvido CÃ³digo 5'), '5')
})

test('registro que não é de equipamento fica sem código', () => {
    assert.equal(logCode('Atualizado Código null'), '')
    assert.equal(logCode('Importado a tabela do período: 30/10/2026 a 30/11/2026'), '')
    assert.equal(logCode('Atualizado usuário 90001'), '')
    assert.equal(logCode(undefined), '')
})
