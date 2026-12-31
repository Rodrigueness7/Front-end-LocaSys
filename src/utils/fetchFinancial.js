import fetchLists from "./fetchLists.js"
import fetchMainList from "./fetchMainList.js"

// Tudo o que as telas do Financeiro usam nos cálculos
export default async function fetchFinancial(token) {
    const [equipments, equipmentRental, equipmentHistory, [branch]] = await Promise.all([
        fetchMainList('findAllEquipment', token),
        fetchMainList('findAllEquipmentRental', token),
        fetchMainList('findAllEquipmentHistory', token),
        fetchLists(['findAllBranch'], token)
    ])
    return { equipments, equipmentRental, equipmentHistory, branch: (branch ?? []).map(item => item.branch) }
}
