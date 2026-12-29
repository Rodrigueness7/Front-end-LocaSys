
import { cookies } from "next/headers"
import PageRegisterEquipment from "./RegisterEquipment"
import { redirect } from 'next/navigation'
import fetchData from "../../../utils/fetchData"
import { jwtDecode } from "jwt-decode"


export default async function RegisterEquipment() {

    const cookieStore = cookies()
    const token = (await cookieStore).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    let permission = jwtDecode(token).permission
    const number = permission.find(number => number == 2)

    
    if(number == undefined) {
        redirect('/')
    }

    let user = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllUser`, token)
    let user_sector = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllUser_sector`, token)
    let branch = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllBranch`, token)
    let sector = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllSector`, token)
    let supplier = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllSupplier`, token)
    let typeEquipment = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllTypeEquipment`, token)
    let situation = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllSituation`, token)

    if(branch.message) {
        redirect('/login')
    }


    return (
        <PageRegisterEquipment dataUser={user} dataUser_sector={user_sector} dataBranch={branch} dataSector={sector} dataSupplier={supplier} dataTypeEquipment={typeEquipment} dataSituation={situation} token={token} ></PageRegisterEquipment>
    )
}