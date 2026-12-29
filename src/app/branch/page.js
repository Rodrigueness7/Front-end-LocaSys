import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import fetchData from "../../utils/fetchData";
import fetchLists from "../../utils/fetchLists";
import { countBy, importStatus, inCirculation } from "../../utils/summary";
import Branch from "./branch";
import { jwtDecode } from "jwt-decode";


export default async function PageBranch() {
    const cookieStore = cookies()
    const token = (await cookieStore).get('token')?.value

     if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission
    const number = permission.find(number => number == 6)

    if(number == undefined) {
        redirect('/')
    }


    const branch = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllBranch`, token)

    if(branch.message) {
        redirect('/login')
    }
    
    const [sectors, equipments, equipmentRental] = await fetchLists(['findAllSector', 'findAllEquipment', 'findAllEquipmentRental'], token)
    const sectorsOf = countBy(sectors, item => item['Branch'].idBranch)
    const equipmentsOf = countBy(inCirculation(equipments), item => item['Branch'].idBranch)
    const periods = equipmentRental ? importStatus(equipmentRental) : []

    const data = branch.map(item => ({
        ...item,
        sectors: sectorsOf(item.idBranch),
        equipments: equipmentsOf(item.idBranch),
        lastImport: periods.find(period => period.idBranch === item.idBranch)
    }))

    return(
        <Branch tableBranch={data}></Branch>
    )
}