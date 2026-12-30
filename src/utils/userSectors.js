// Setores podem ter o mesmo nome em filiais diferentes. Por isso as buscas usam o nome e a filial

const matchingSectors = (dataSector, sector, branch) => dataSector.filter(item =>
    item.sector === sector && (!branch || item['Branch'].branch === branch)
)

// Devolve o setor só quando não há dúvida de qual é
export const findSector = (dataSector, sector, branch) => {
    const matches = matchingSectors(dataSector, sector, branch)
    return matches.length === 1 ? matches[0] : undefined
}

// Mostra a filial junto apenas quando o nome do setor se repete
export const sectorLabel = (dataSector, idSector, defaultName = '') => {
    const current = dataSector.find(item => item.idSector === idSector)
    if (!current) return defaultName

    return matchingSectors(dataSector, current.sector).length > 1
        ? `${current.sector} (${current['Branch'].branch})`
        : current.sector
}

// Só considera usuários ativos (os que vêm em dataUser)
const activeLinks = (dataUser, dataUser_sector) => {
    const active = new Set(dataUser.map(item => item.idUser))
    return Array.isArray(dataUser_sector) ? dataUser_sector.filter(item => active.has(item.idUser)) : []
}

export const usersInSector = (dataUser, dataUser_sector, dataSector, sector, branch) => {
    const ids = new Set(matchingSectors(dataSector, sector, branch).map(item => item.idSector))
    const links = activeLinks(dataUser, dataUser_sector).filter(item => ids.has(item.idSector))
    return [...new Set(links.map(item => item['User'].username))]
}

export const sectorsOfUser = (dataUser, dataUser_sector, dataSector, username, branch) => {
    const links = activeLinks(dataUser, dataUser_sector).filter(item => item['User'].username === username)
    const ids = new Set(links.map(item => item.idSector))
    const sectors = dataSector.filter(item => ids.has(item.idSector) && (!branch || item['Branch'].branch === branch))
    return [...new Set(sectors.map(item => item.sector))]
}
