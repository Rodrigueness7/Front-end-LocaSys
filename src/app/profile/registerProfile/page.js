import fetchLists from "@/utils/fetchLists"
import ProfileForm from "../profileForm"
import getToken from "@/utils/getToken"

export default async function PageRegisterProfile() {
    const token = await getToken()

    const [data] = await fetchLists(['findAllPermission'], token)
    const permissions = (data ?? []).map(item => ({ id: item.idPermission, section: item.section, permission: item.permission, allow: false }))

    return <ProfileForm permissions={permissions} token={token}></ProfileForm>
}
