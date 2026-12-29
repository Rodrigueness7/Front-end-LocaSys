const RESERVE = 4
const ACTIVE = 1

// Os marcados continuam marcados ao buscar outro equipamento, por isso a tela mostra todos, na ordem em que foram marcados
export const selectedRows = (selectedIds, rows) => selectedIds.map(id => rows.find(row => row.id === id)).filter(Boolean)

export const equipmentLabel = (row) => row['Código'] || `${row['Equipamento']} (sem código)`

// Um campo bloqueado na tela não pode ser gravado, mesmo que tenha sido escolhido antes
export const enabledChoice = (choice, placeDisabled) => placeDisabled
    ? { ...choice, idBranch: null, idUser: null, idSector: null }
    : choice

// O que não foi escolhido na tela mantém o dado atual do equipamento
export const transferData = (current, { idBranch, idUser, idSector, idTypeEquipment, idSituation }) => {
    const newSituation = idUser && idSector ? ACTIVE : idSituation ?? current['Situation']?.idSituation ?? null
    const isReserve = newSituation === RESERVE

    return {
        idBranch: idBranch ?? current['Branch'].idBranch,
        idUser: isReserve ? null : idUser ?? current['User']?.idUser ?? null,
        idSector: isReserve ? null : idSector ?? current['Sector']?.idSector ?? null,
        idTypeEquipment: idTypeEquipment ?? current['TypeEquipment'].idTypeEquipment,
        idSituation: newSituation
    }
}
