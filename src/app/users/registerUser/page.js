import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import fetchLists from "@/utils/fetchLists"
import { countBy } from "@/utils/summary"
import UserForm from "../userForm"

export default async function PageRegisterUser() {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(11)) {
        redirect('/')
    }

    const [sectors, dataProfile, users, profilePermissions] = await fetchLists(['findAllSector', 'findAllProfile', 'findAllUser', 'findAllProfile_permission'], token)
    const allowedOf = countBy(profilePermissions?.filter(item => item.allow), item => item['Profile']?.profile)
    const profiles = (dataProfile ?? []).map(item => ({ id: item.idProfile, name: item.profile, permissions: allowedOf(item.profile) })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

    return <UserForm users={users ?? []} sectors={sectors ?? []} profiles={profiles} token={token}></UserForm>
}
