import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"
import EquipmentForm from "../../equipmentForm"
import formLists from "../../formLists"

export default async function PageUpdateEquipment({ params }) {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(3)) {
        redirect('/')
    }

    const idEquipment = Number((await params).idEquipment)
    const equipment = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findEquipmentId/${idEquipment}`, token)

    if (equipment.message || equipment.errorMessage) {
        redirect('/equipment')
    }

    const [lists, [equipments, histories]] = await Promise.all([formLists(token), fetchLists(['findAllEquipment', 'findAllEquipmentHistory'], token)])
    const history = histories && histories.filter(item => item['Equipment']?.idEquipment === idEquipment)

    return <EquipmentForm equipment={equipment} equipments={equipments ?? []} history={history} lists={lists} canSeeValue={permission.includes(5)} token={token}></EquipmentForm>
}
