// Procura o equipamento pelo código digitado e diz o motivo quando ele não pode ser o substituto
export default function findReplacement(current, codProd, equipments) {
    const code = String(codProd).trim()
    if (code === '') return {}

    const found = equipments.find(item => item.codProd != null && String(item.codProd) === code)
    if (!found) return { reason: 'Nenhum equipamento com esse código.' }
    if (found.idEquipment === current.idEquipment) return { reason: 'Não é possível substituir pelo mesmo equipamento.' }

    if (found.deletedAt != null) return { found, reason: 'Este equipamento foi deletado.' }
    if (found.returnDate != null || found['Situation']?.situation === 'Devolvido') return { found, reason: 'Este equipamento já foi devolvido.' }
    if (found['User']) return { found, reason: `Este equipamento está com o usuário ${found['User'].username}. Para usar como substituto, tire o usuário dele primeiro.` }
    return { found }
}
