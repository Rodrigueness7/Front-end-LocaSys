import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"
import ProfileForm from "../../profileForm"

export default async function PageUpdateProfile({ params }) {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(17)) {
        redirect('/')
    }

    const idProfile = Number((await params).idProfile)
    const profile = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findProfile/${idProfile}`, token)

    if (profile.message || profile.errorMessage) {
        redirect('/profile')
    }

    const [data, users] = await fetchLists([`findPermissionIdProfile_permission/${idProfile}`, 'findAllUser'], token)
    const permissions = (data ?? []).map(item => ({ id: item.idProfile_permission, section: item['Permission'].section, permission: item['Permission'].permission, allow: item.allow }))
    const totalUsers = users && users.filter(item => item['Profile']?.idProfile === idProfile).length

    return <ProfileForm profile={profile} permissions={permissions} totalUsers={totalUsers} token={token}></ProfileForm>
}
