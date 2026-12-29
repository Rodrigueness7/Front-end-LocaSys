import { test, mock, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import addData from '../src/utils/addData.js'
import updateData from '../src/utils/updateData.js'
import deleteData from '../src/utils/deleteData.js'
import inactivateData from '../src/utils/inactivateData.js'
import fetchData from '../src/utils/fetchData.js'

afterEach(() => mock.restoreAll())

const URL = 'http://api/rota'
const answer = (body) => mock.method(globalThis, 'fetch', async () => ({ json: async () => body }))

const requests = [
    ['addData', 'POST', (result) => addData(URL, { a: 1 }, 'token', result), { a: 1 }],
    ['updateData', 'PUT', (result) => updateData(URL, { a: 1 }, 'token', result), { a: 1 }],
    ['inactivateData', 'PUT', (result) => inactivateData(URL, { a: 1 }, 'token', result), { a: 1 }],
    ['deleteData', 'DELETE', (result) => deleteData(URL, 'token', result), undefined]
]

for (const [name, method, send, body] of requests) {
    test(`${name}: envia ${method} com o token e devolve sucesso ou erro`, async () => {
        const request = answer({ successMessage: 'ok' })
        const result = mock.fn()
        await send(result)

        const [url, options] = request.mock.calls[0].arguments
        assert.equal(url, URL)
        assert.equal(options.method, method)
        assert.equal(options.headers.Authorization, 'token')
        assert.deepEqual(options.body && JSON.parse(options.body), body)
        assert.deepEqual(result.mock.calls[0].arguments, [{ success: 'ok' }])

        mock.restoreAll()
        answer({ errorMessage: 'falhou' })
        const failed = mock.fn()
        await send(failed)
        assert.deepEqual(failed.mock.calls[0].arguments, [{ error: 'falhou' }])
    })
}

test('updateData: sucesso com observação também é sucesso', async () => {
    answer({ successMessageObs: 'atualizado em parte' })
    const result = mock.fn()
    await updateData(URL, {}, 'token', result)
    assert.deepEqual(result.mock.calls[0].arguments, [{ success: 'atualizado em parte' }])
})

test('fetchData: envia o token e devolve os dados', async () => {
    const request = answer([{ id: 1 }])
    assert.deepEqual(await fetchData(URL, 'token'), [{ id: 1 }])
    assert.equal(request.mock.calls[0].arguments[1].headers.Authorization, 'token')
})
