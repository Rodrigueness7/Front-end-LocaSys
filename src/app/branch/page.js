import fetchLists from "../../utils/fetchLists";
import { countBy, importStatus, inCirculation } from "../../utils/summary";
import Branch from "./branch";
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageBranch() {
    const token = await getToken()

    const branch = await fetchMainList('findAllBranch', token)

    const [sectors, equipments, equipmentRental] = await fetchLists(['findAllSector', 'findAllEquipment', 'findAllEquipmentRental'], token)
    const sectorsOf = countBy(sectors, item => item['Branch'].idBranch)
    const equipmentsOf = countBy(inCirculation(equipments), item => item['Branch'].idBranch)
    const periods = equipmentRental ? importStatus(equipmentRental) : []

    const data = branch.map(item => ({
        ...item,
        sectors: sectorsOf(item.idBranch),
        equipments: equipmentsOf(item.idBranch),
        lastImport: periods.find(period => period.idBranch === item.idBranch)
    }))

    return(
        <Branch tableBranch={data}></Branch>
    )
}
