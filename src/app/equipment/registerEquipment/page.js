import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import EquipmentForm from "../equipmentForm"
import formLists from "../formLists"

export default async function PageRegisterEquipment() {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(2)) {
        redirect('/')
    }

    return <EquipmentForm lists={await formLists(token)} token={token}></EquipmentForm>
}
