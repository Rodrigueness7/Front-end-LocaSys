import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import fetchLists from "@/utils/fetchLists"
import ProfileForm from "../profileForm"

export default async function PageRegisterProfile() {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(16)) {
        redirect('/')
    }

    const [data] = await fetchLists(['findAllPermission'], token)
    const permissions = (data ?? []).map(item => ({ id: item.idPermission, section: item.section, permission: item.permission, allow: false }))

    return <ProfileForm permissions={permissions} token={token}></ProfileForm>
}
