import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import fetchData from "../../utils/fetchData"
import fetchLists from "../../utils/fetchLists"
import { countBy, inCirculation } from "../../utils/summary"
import Sector from "./sector"
import { jwtDecode } from "jwt-decode"


export default async function PageSector() {
    const cookieStore = cookies()
    const token = (await cookieStore).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    let permission = jwtDecode(token).permission
    const number = permission.find(number => number == 19)

    const sector = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllSector`, token)

    if (sector.message) {
        redirect('/login')
    }

    if(number == undefined) {
        redirect('/')
    }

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