import fetchLists from "../../utils/fetchLists"
import { countBy, inCirculation } from "../../utils/summary"
import Sector from "./sector"
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageSector() {
    const token = await getToken()

    const sector = await fetchMainList('findAllSector', token)

    const [equipments, users, usersSectors, branches] = await fetchLists(['findAllEquipment', 'findAllUser', 'findAllUser_sector', 'findAllBranch'], token)
    const equipmentsOf = countBy(inCirculation(equipments), item => item['Sector']?.idSector)
    // O vínculo continua gravado depois que o usuário é deletado, então conta só quem está na lista de usuários
    const activeUsers = users && new Set(users.map(item => item.idUser))
    const usersOf = countBy(activeUsers && usersSectors?.filter(item => activeUsers.has(item.idUser)), item => item.idSector)

    let formatedSector = sector.map((item) => {
            let dataTable = {
                ['id'] : item.idSector,
                idBranch : item['Branch'].idBranch,
                ['Setor'] : item.sector,
                ['Filial'] : item['Branch'].branch,
                ['Usuários'] : usersOf(item.idSector),
                ['Equipamentos'] : equipmentsOf(item.idSector)
            }
            return dataTable
        })

    return (
        <Sector tableSector={formatedSector} branches={branches ?? []} token={token}></Sector>
    )
}
