import { redirect } from "next/navigation"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"
import ProfileForm from "../../profileForm"
import getToken from "@/utils/getToken"

export default async function PageUpdateProfile({ params }) {
    const token = await getToken()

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
