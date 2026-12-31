import fetchLists from "@/utils/fetchLists"
import Report from "./report";
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageReport({ searchParams }) {
    const token = await getToken()

    const equipmentRental = await fetchMainList('findAllEquipmentRental', token)
    const [equipmentHistory, branch] = (await fetchLists(['findAllEquipmentHistory', 'findAllBranch'], token)).map(list => list ?? [])

    // O painel do início abre direto o relatório que tem algo para conferir
    const { filial, relatorio } = await searchParams

    return(
        <Report key={`${filial} ${relatorio}`} initialBranch={filial} initialReport={relatorio} equipmentHistory={equipmentHistory} equipmentRental={equipmentRental} branch={branch} token={token}></Report>

    )

}
