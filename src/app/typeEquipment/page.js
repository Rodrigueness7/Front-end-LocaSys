import fetchLists from "../../utils/fetchLists"
import { countBy, inSituation, totalValue, withCompany } from "../../utils/summary"
import TypeEquipmet from "./typeEquipment"
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageTypeEquipment() {
    const token = await getToken()

    const dataTypeEquipmet = await fetchMainList('findAllTypeEquipment', token)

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
