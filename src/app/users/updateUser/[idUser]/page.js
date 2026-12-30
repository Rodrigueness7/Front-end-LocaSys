import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"
import { countBy } from "@/utils/summary"
import UserForm from "../../userForm"

export default async function PageUpdateUser({ params }) {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(12)) {
        redirect('/')
    }

    const idUser = Number((await params).idUser)
    const user = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findIdUser/${idUser}`, token)

    if (user.message || user.errorMessage) {
        redirect('/users')
    }

    const [sectors, dataProfile, usersSectors, profilePermissions] = await fetchLists(['findAllSector', 'findAllProfile', 'findAllUser_sector', 'findAllProfile_permission'], token)
    const allowedOf = countBy(profilePermissions?.filter(item => item.allow), item => item['Profile']?.profile)
    const profiles = (dataProfile ?? []).map(item => ({ id: item.idProfile, name: item.profile, permissions: allowedOf(item.profile) })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    const idProfile = profiles.find(item => item.name === user['Profile']?.profile)?.id

    return <UserForm user={{ ...user, idProfile }} sectors={sectors ?? []} profiles={profiles} usersSectors={usersSectors ?? []} token={token}></UserForm>
}
