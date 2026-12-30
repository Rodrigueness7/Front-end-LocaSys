import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readSession } from '../src/utils/session.js'

const encode = (data) => Buffer.from(JSON.stringify(data)).toString('base64url')
const token = (data) => [encode({ alg: 'HS256' }), encode(data), 'assinatura'].join('.')
const NOW = Date.UTC(2026, 11, 30)
const exp = NOW / 1000 + 60

test('login dentro da validade é aceito', () => {
    assert.deepEqual(readSession(token({ user: 'bia', permission: [1], exp }), NOW).permission, [1])
})

test('login vencido, sem validade ou sem permissões não é aceito', () => {
    assert.equal(readSession(token({ permission: [1], exp: NOW / 1000 }), NOW), null)
    assert.equal(readSession(token({ permission: [1] }), NOW), null)
    assert.equal(readSession(token({ exp }), NOW), null)
})

test('sem login ou com um texto qualquer não quebra', () => {
    for (const value of [undefined, '', 'undefined', 'a.b.c']) assert.equal(readSession(value, NOW), null)
})
