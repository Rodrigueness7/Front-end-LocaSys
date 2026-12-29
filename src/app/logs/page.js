import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import fetchData from "../../utils/fetchData"
import fetchLists from "../../utils/fetchLists"
import { jwtDecode } from "jwt-decode"
import Logs from "./log"


export default async function PageLogs() {

    const cookieStore = cookies()
    const token = (await cookieStore).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    let permission = jwtDecode(token).permission
    const number = permission.find(number => number == 35)

    
    if(number == undefined) {
        redirect('/')
    }

    const log = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllLog`, token)

    const formatedlog = log.map(itens => {
        return {
            ['id']: itens.idLog,
            ['Usuário']: itens['User'].username,
            ['Ação']: itens.action,
            ['Descrição']: itens.description,
            ['Data']: new Date(itens.actionDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
        }
    }).sort((a,b) => {
        return b.id - a.id
    })

    // Usados quando a pessoa busca um código. Só vai para a tela o que ela mostra
    const [equipments, histories] = await fetchLists(['findAllEquipment', 'findAllEquipmentHistory'], token)

    const historyOf = {}
    for (const { idEquipmentHistory, reason, entryDate, returnDate, createdAt, User, Sector, Branch, Equipment } of histories ?? []) {
        if (!Equipment) continue
        (historyOf[Equipment.idEquipment] ??= []).push({ idEquipmentHistory, reason, entryDate, returnDate, createdAt, User, Sector, Branch: { branch: Branch?.branch } })
    }

    const dataEquipment = (equipments ?? []).filter(item => item.codProd != null).map(item => ({
        id: item.idEquipment,
        codProd: String(item.codProd),
        equipment: item.equipment,
        situation: item['Situation']?.situation,
        isDeleted: item.deletedAt != null,
        user: item['User']?.username,
        sector: item['Sector']?.sector,
        branch: item['Branch']?.branch,
        history: histories && (historyOf[item.idEquipment] ?? [])
    }))

    return (
       <Logs data={formatedlog} equipments={dataEquipment}></Logs>
    )
}