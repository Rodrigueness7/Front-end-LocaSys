import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import fetchData from "../../utils/fetchData"
import fetchLists from "../../utils/fetchLists"
import { countBy } from "../../utils/summary"
import Profile from "./profile"
import { jwtDecode } from "jwt-decode"


export default async function PageProfile() {

    const cookieStore = cookies()
    const token = (await cookieStore).get('token')?.value

     if (!token) {
        redirect('/login')
    }

    let permissionUser = jwtDecode(token).permission
    const number = permissionUser.find(number => number == 15)

    if(number == undefined) {
        redirect('/')
    }

   
    const dataProfile = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllProfile`, token)

    if(dataProfile.message) {
       redirect('/login')
    }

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