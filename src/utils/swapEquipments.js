// O equipamento assume o lugar do outro: filial, usuário e setor
const placeOf = (item) => ({
    idBranch: item['Branch'].idBranch,
    idUser: item['User']?.idUser ?? null,
    idSector: item['Sector']?.idSector ?? null
})

const updateOf = (item, other) => ({
    idEquipment: item.idEquipment,
    codProd: item.codProd,
    equipment: item.equipment,
    idTypeEquipment: item['TypeEquipment'].idTypeEquipment,
    value: item.value,
    idSupplier: item['Supplier'].idSupplier,
    entryDate: item.entryDate,
    idSituation: other['Situation']?.idSituation ?? null,
    updatedAt: item.updatedAt,
    ...placeOf(other)
})

const historyOf = (item, other) => ({
    idEquipmentHistory: 0,
    idEquipment: item.idEquipment,
    reason: null,
    value: item.value,
    entryDate: item.entryDate,
    returnDate: item.returnDate,
    ...placeOf(other)
})

export default function swapEquipments(first, second) {
    return {
        updates: [updateOf(first, second), updateOf(second, first)],
        histories: [historyOf(first, second), historyOf(second, first)]
    }
}
