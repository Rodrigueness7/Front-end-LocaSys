import PageHome from "./Home"
import fetchLists from "@/utils/fetchLists"
import getToken from "@/utils/getToken"

export const metadata = {
    title: "Locasys",
    description: "Controle de equipamentos alugados",
}

export default async function Home() {
    const token = await getToken()

    const [branch, equipments, equipmentRental, equipmentHistory, logs] = await fetchLists(['findAllBranch', 'findAllEquipment', 'findAllEquipmentRental', 'findAllEquipmentHistory', 'findAllLog'], token)

    return (
        <PageHome branch={branch} equipments={equipments} equipmentRental={equipmentRental} equipmentHistory={equipmentHistory} logs={logs}></PageHome>
    )
}
