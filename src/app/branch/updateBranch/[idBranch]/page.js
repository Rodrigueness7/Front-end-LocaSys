import { redirect } from "next/navigation"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"
import { countBy, importStatus, inCirculation } from "@/utils/summary"
import BranchForm from "../../branchForm"
import getToken from "@/utils/getToken"

export default async function PageUpdateBranch({ params }) {
    const token = await getToken()

    const idBranch = Number((await params).idBranch)
    const branch = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findBranch/${idBranch}`, token)

    if (branch.message || branch.errorMessage) {
        redirect('/branch')
    }

    const [branches, sectors, equipments, equipmentRental] = await fetchLists(['findAllBranch', 'findAllSector', 'findAllEquipment', 'findAllEquipmentRental'], token)
    const lastImport = equipmentRental && importStatus(equipmentRental).find(item => item.idBranch === idBranch)
    const summary = [
        ['Setores', countBy(sectors, item => item['Branch'].idBranch)(idBranch)],
        ['Equipamentos', countBy(inCirculation(equipments), item => item['Branch'].idBranch)(idBranch)],
        ['Última planilha', equipmentRental && (lastImport ? `até ${lastImport.until}` : 'Nenhuma')],
        ['Situação', lastImport?.status]
    ]

    return <BranchForm branch={branch} branches={branches ?? []} summary={summary} token={token}></BranchForm>
}
