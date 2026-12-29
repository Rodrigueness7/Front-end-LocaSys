// Ordem e nome das linhas na tela de perfil
const SECTIONS = {
    equipment: 'Equipamentos',
    equipmentHistory: 'Histórico do equipamento',
    equipmentRental: 'Planilhas de aluguel',
    branch: 'Filiais',
    sector: 'Setores',
    supplier: 'Fornecedores',
    contact: 'Contatos',
    typeEquipment: 'Tipos de equipamento',
    situation: 'Situações',
    user: 'Usuários',
    users_sectors: 'Setores do usuário',
    profile: 'Perfis',
    profile_permission: 'Permissões do perfil',
    permission: 'Lista de permissões',
    log: 'Log'
}

export const ACTIONS = [
    { action: 'Ler', name: 'Ver' },
    { action: 'Adicionar', name: 'Adicionar' },
    { action: 'Atualizar', name: 'Editar' },
    { action: 'Deletar', name: 'Deletar' }
]
const SPECIAL = { Valor: 'Ver valores', password: 'Trocar senha' }

export const permissionKey = (section, action) => `${section}:${action}`

// items: { id, section, permission, allow }. Uma linha por tela, só com as ações que existem nela
export const permissionRows = (items) => {
    const order = Object.keys(SECTIONS)
    const position = (section) => order.includes(section) ? order.indexOf(section) : order.length
    const has = new Set(items.map(item => permissionKey(item.section, item.permission)))

    return [...new Set(items.map(item => item.section))]
        .sort((a, b) => position(a) - position(b) || a.localeCompare(b))
        .map(section => {
            const special = items.find(item => item.section === section && !ACTIONS.some(({ action }) => action === item.permission))
            return {
                section,
                name: SECTIONS[section] ?? section,
                actions: ACTIONS.map(({ action }) => has.has(permissionKey(section, action)) ? action : null),
                special: special && { action: special.permission, name: SPECIAL[special.permission] ?? special.permission }
            }
        })
}

// Se a mesma permissão estiver gravada duas vezes, vale a primeira, que é a que a API consulta
export const permissionState = (items) => {
    const state = {}
    for (const { section, permission, allow } of items) state[permissionKey(section, permission)] ??= Boolean(allow)
    return state
}

// Quem edita precisa ver. Por isso Editar marca Ver, e Ver não pode ser desmarcado enquanto Editar estiver marcado
export const togglePermission = (state, section, action, checked) => {
    if (action === 'Ler' && !checked && state[permissionKey(section, 'Atualizar')]) return state

    const next = { ...state, [permissionKey(section, action)]: checked }
    if (action === 'Atualizar' && checked && permissionKey(section, 'Ler') in state) next[permissionKey(section, 'Ler')] = true
    return next
}
