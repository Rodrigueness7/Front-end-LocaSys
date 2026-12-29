// Vínculos entre usuários e setores. Só considera usuários ativos (os que vêm em dataUser)
const activeLinks = (dataUser, dataUser_sector) => {
    const active = new Set(dataUser.map(item => item.idUser))
    return Array.isArray(dataUser_sector) ? dataUser_sector.filter(item => active.has(item.idUser)) : []
}

export const usersInSector = (dataUser, dataUser_sector, sector) => {
    const links = activeLinks(dataUser, dataUser_sector).filter(item => item['Sector'].sector === sector)
    return [...new Set(links.map(item => item['User'].username))]
}

export const sectorsOfUser = (dataUser, dataUser_sector, username) => {
    const links = activeLinks(dataUser, dataUser_sector).filter(item => item['User'].username === username)
    return [...new Set(links.map(item => item['Sector'].sector))]
}
