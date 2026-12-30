import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import fetchData from "../../utils/fetchData"
import fetchLists from "../../utils/fetchLists"
import { countBy, inSituation, totalValue, withCompany } from "../../utils/summary"
import { jwtDecode } from "jwt-decode"
import TypeEquipmet from "./typeEquipment"


export default async function PageTypeEquipment() {

    const cookieStore = cookies()
    const token = (await cookieStore).get('token')?.value

     if (!token) {
        redirect('/login')
    }

    let permissionUser = jwtDecode(token).permission
    const number = permissionUser.find(number => number == 48)

    const dataTypeEquipmet = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllTypeEquipment`, token)

    if(dataTypeEquipmet.message) {
       redirect('/login')
    }

    if(number == undefined) {
        redirect('/')
    }

    const equipments = withCompany((await fetchLists(['findAllEquipment'], token))[0])
    const typeOf = (item) => item['TypeEquipment']?.idTypeEquipment
    const countIn = (situation) => countBy(inSituation(equipments, situation), typeOf)
    const [inUse, inReserve, pending, inactive] = ['Ativo', 'Reserva', 'Pendente', 'Inativo'].map(countIn)
    const total = countBy(equipments, typeOf)

    let formatDataTyeEquipmet = dataTypeEquipmet.map(item => {
       const id = item.idTypeEquipment
       return {
        ['id'] : item.idTypeEquipment,
        ['Tipo'] : item.typeEquipment,
        ['Em uso'] : inUse(id),
        ['Na reserva'] : inReserve(id),
        ['Pendentes'] : pending(id),
        ['Inativos'] : inactive(id),
        ['Total'] : total(id),
        ['Aluguel por mês'] : totalValue(equipments?.filter(equipment => typeOf(equipment) === id))
       }
    })

    return (
      <TypeEquipmet tableTypeEquipment={formatDataTyeEquipmet} token={token}></TypeEquipmet>
   
        
    )
}