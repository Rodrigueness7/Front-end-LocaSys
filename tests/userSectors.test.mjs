import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findSector, sectorLabel, sectorsOfUser, usersInSector } from '../src/utils/userSectors.js'

const matriz = { idBranch: 1, branch: 'Matriz' }
const filial = { idBranch: 2, branch: 'Filial 2' }
const sectors = [
    { idSector: 1, sector: 'TI', Branch: matriz },
    { idSector: 2, sector: 'RH', Branch: matriz },
    { idSector: 3, sector: 'TI', Branch: filial }
]
const users = [{ idUser: 1, username: 'ana' }, { idUser: 2, username: 'bia' }]
const link = (idUser, username, idSector) => ({ idUser, idSector, User: { username }, Sector: { sector: sectors.find(item => item.idSector === idSector).sector } })
const links = [link(1, 'ana', 1), link(1, 'ana', 2), link(2, 'bia', 3), link(9, 'inativo', 1)]

test('acha o setor certo quando o nome se repete em outra filial', () => {
    assert.equal(findSector(sectors, 'TI', 'Matriz').idSector, 1)
    assert.equal(findSector(sectors, 'TI', 'Filial 2').idSector, 3)
})

test('não escolhe um setor quando há dúvida ou quando ele não é da filial', () => {
    assert.equal(findSector(sectors, 'TI', ''), undefined)
    assert.equal(findSector(sectors, 'RH', 'Filial 2'), undefined)
    assert.equal(findSector(sectors, 'RH', '').idSector, 2)
})

test('mostra a filial só quando o nome do setor se repete', () => {
    assert.equal(sectorLabel(sectors, 1), 'TI (Matriz)')
    assert.equal(sectorLabel(sectors, 2), 'RH')
    assert.equal(sectorLabel(sectors, 99, 'Antigo'), 'Antigo')
})

test('lista só os usuários ativos do setor na filial escolhida', () => {
    assert.deepEqual(usersInSector(users, links, sectors, 'TI', 'Matriz'), ['ana'])
    assert.deepEqual(usersInSector(users, links, sectors, 'TI', 'Filial 2'), ['bia'])
    assert.deepEqual(usersInSector(users, links, sectors, 'TI', ''), ['ana', 'bia'])
})

test('lista os setores do usuário', () => {
    assert.deepEqual(sectorsOfUser(users, links, sectors, 'ana', ''), ['TI', 'RH'])
    assert.deepEqual(sectorsOfUser(users, links, sectors, 'ana', 'Filial 2'), [])
})

test('resposta de erro da API não quebra as listas', () => {
    assert.deepEqual(usersInSector(users, { errorMessage: 'Usuário sem permissão' }, sectors, 'TI', ''), [])
})
