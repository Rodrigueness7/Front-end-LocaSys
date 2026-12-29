// Escolhas de setor e usuário no cadastro de equipamento, sempre por id, porque o nome do setor se repete entre filiais
const byName = (a, b) => a.name.localeCompare(b.name, 'pt-BR')

// O que está gravado continua na lista, mesmo que não combine mais com a filial ou o setor
const withCurrent = (options, current) =>
    current && !options.some(item => item.id === current.id) ? [current, ...options] : options

export const sectorOptions = (sectors, idBranch, current) => withCurrent(
    sectors.filter(item => item['Branch'].idBranch === idBranch).map(item => ({ id: item.idSector, name: item.sector })).sort(byName),
    current
)

const linksOf = (sectors, usersSectors, idBranch) => {
    const ids = new Set(sectors.filter(item => item['Branch'].idBranch === idBranch).map(item => item.idSector))
    return usersSectors.filter(item => ids.has(item.idSector))
}

// Sem setor escolhido, mostra todos os usuários da filial
export const userOptions = ({ users, sectors, usersSectors, idBranch, idSector }, current) => {
    const ids = new Set(linksOf(sectors, usersSectors, idBranch).filter(item => !idSector || item.idSector === idSector).map(item => item.idUser))
    return withCurrent(users.filter(item => ids.has(item.idUser)).map(item => ({ id: item.idUser, name: item.username })).sort(byName), current)
}

// Quem só tem um setor na filial não precisa escolher
export const onlySectorOf = ({ sectors, usersSectors, idBranch }, idUser) => {
    const ids = [...new Set(linksOf(sectors, usersSectors, idBranch).filter(item => item.idUser === idUser).map(item => item.idSector))]
    return ids.length === 1 ? ids[0] : null
}
