import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import PageHome from "./Home"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"

export const metadata = {
    title: "Locasys",
    description: "Controle de equipamentos alugados",
}

export default async function Home() {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const branch = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllBranch`, token)

    if (branch.message) {
        redirect('/login')
    }

    const [equipments, equipmentRental, equipmentHistory, logs] = await fetchLists(['findAllEquipment', 'findAllEquipmentRental', 'findAllEquipmentHistory', 'findAllLog'], token)

    return (
        <PageHome branch={branch} equipments={equipments} equipmentRental={equipmentRental} equipmentHistory={equipmentHistory} logs={logs}></PageHome>
    )
}
