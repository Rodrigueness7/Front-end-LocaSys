import fetchLists from "@/utils/fetchLists"

// Listas que o cadastro de equipamento usa para montar as escolhas
export default async function formLists(token) {
    const [users, usersSectors, branches, sectors, suppliers, types, situations] = (await fetchLists([
        'findAllUser',
        'findAllUser_sector',
        'findAllBranch',
        'findAllSector',
        'findAllSupplier',
        'findAllTypeEquipment',
        'findAllSituation'
    ], token)).map(list => list ?? [])

    return { users, usersSectors, branches, sectors, suppliers, types, situations }
}
