import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { canOpen, permissionOf } from '../src/utils/routePermissions.js'

const app = new URL('../src/app', import.meta.url)
const routes = readdirSync(app, { recursive: true })
    .map(file => file.replaceAll('\\', '/'))
    .filter(file => /(^|\/)page\.js$/.test(file))
    .map(file => '/' + file.replace(/\/?page\.js$/, ''))

test('toda tela do sistema tem uma permissão definida', () => {
    assert.ok(routes.length > 20)
    const withoutRule = routes.filter(route => !['/', '/login'].includes(route) && permissionOf(route) === undefined)
    assert.deepEqual(withoutRule, [])
})

test('vale a regra mais específica, e o PDF segue a da lista', () => {
    assert.equal(permissionOf('/users/updateUser/5'), 12)
    assert.equal(permissionOf('/users/report'), 10)
    assert.equal(permissionOf('/reportComparative/pdf'), 31)
})

test('abre só com a permissão certa', () => {
    assert.equal(canOpen([10], '/users'), true)
    assert.equal(canOpen([10], '/users/updateUser/5'), false)
    assert.equal(canOpen([12], '/users'), false)
    assert.equal(canOpen([], '/'), true)
})

test('tela sem regra fica bloqueada, mesmo com endereço parecido', () => {
    assert.equal(canOpen([1, 10], '/telaNova'), false)
    assert.equal(canOpen([10], '/usersNovo'), false)
})

test('tela com mais de uma permissão exige todas', () => {
    assert.equal(canOpen([1, 5, 27, 31], '/financial/summary'), true)
    assert.equal(canOpen([1, 27, 31], '/financial/summary'), false)
    assert.equal(canOpen([1, 5, 27, 31], '/financial/pdf'), true)
})
