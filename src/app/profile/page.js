import fetchLists from "../../utils/fetchLists"
import { countBy } from "../../utils/summary"
import Profile from "./profile"
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageProfile() {
    const token = await getToken()

    const dataProfile = await fetchMainList('findAllProfile', token)

    const [users, permissions] = await fetchLists(['findAllUser', 'findAllProfile_permission'], token)
    const usersOf = countBy(users, item => item['Profile']?.idProfile)
    const profileOf = (item) => item['Profile']?.profile
    const allowedOf = countBy(permissions?.filter(item => item.allow), profileOf)
    const permissionsOf = countBy(permissions, profileOf)

    const formattedDataProfile = dataProfile.map(item => {
        return {
            ['id'] : item.idProfile,
            ['Perfil'] : item.profile,
            ['Usuários'] : usersOf(item.idProfile),
            ['Permissões'] : allowedOf(item.profile),
            total : permissionsOf(item.profile)
        }
    })

    return (
      <Profile tableProfile={formattedDataProfile}></Profile>

    )
}
