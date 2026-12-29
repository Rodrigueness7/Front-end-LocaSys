const RESERVE = 4
const ACTIVE = 1

// Só entram na alteração os itens marcados que estão na lista filtrada
export const visibleSelection = (selectedIds, rows) => rows.filter(row => selectedIds.includes(row.id))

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
