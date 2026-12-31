import { redirect } from "next/navigation"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"
import EquipmentForm from "../../equipmentForm"
import formLists from "../../formLists"
import getToken from "@/utils/getToken"
import { readSession } from "@/utils/session"

export default async function PageUpdateEquipment({ params }) {
    const token = await getToken()

    const idEquipment = Number((await params).idEquipment)
    const equipment = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findEquipmentId/${idEquipment}`, token)

    if (equipment.message || equipment.errorMessage) {
        redirect('/equipment')
    }

    const [lists, [equipments, histories]] = await Promise.all([formLists(token), fetchLists(['findAllEquipment', 'findAllEquipmentHistory'], token)])
    const history = histories && histories.filter(item => item['Equipment']?.idEquipment === idEquipment)

    return <EquipmentForm equipment={equipment} equipments={equipments ?? []} history={history} lists={lists} canSeeValue={readSession(token).permission.includes(5)} token={token}></EquipmentForm>
}
