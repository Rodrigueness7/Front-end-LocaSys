import { importedPeriods, isNextMissing, lastPeriodByBranch, nextPeriod } from "./importedPeriods.js"
import { rentalReport } from "./rentalReport.js"

// Sem permissão, a API devolve uma mensagem no lugar da lista. Nesse caso o valor fica null
export const listOrNull = (data) => Array.isArray(data) ? data : null

const situationOf = (item) => item['Situation']?.situation

// Tudo o que ainda não foi devolvido nem deletado. O inativo entra, pois continua alugado
export const withCompany = (equipments) => equipments?.filter(item =>
    item.deletedAt == null && item.returnDate == null && situationOf(item) !== 'Devolvido') ?? null

// O que aparece na tela de equipamentos sem nenhum filtro
export const inCirculation = (equipments) => withCompany(equipments)?.filter(item => situationOf(item) !== 'Inativo') ?? null

export const inSituation = (equipments, situation) => equipments?.filter(item => situationOf(item) === situation) ?? null

// Devolve uma função que diz quantos itens cada id tem. Sem a lista, devolve vazio, e a tabela esconde a coluna
export const countBy = (items, idOf) => {
    if (!items) return () => ''

    const totals = new Map()
    for (const item of items) totals.set(idOf(item), (totals.get(idOf(item)) ?? 0) + 1)
    return (id) => totals.get(id) ?? 0
}

// Quem não pode ver valores recebe os equipamentos sem o campo value
export const totalValue = (equipments) => {
    if (!equipments || equipments.some(item => item.value === undefined)) return ''
    return equipments.reduce((total, item) => total + Math.round(Number(item.value) * 100), 0) / 100
}

export const equipmentsByBranch = (equipments) => {
    const totals = countBy(equipments, item => item['Branch'].branch)
    return [...new Set(equipments.map(item => item['Branch'].branch))]
        .map(branch => ({ branch, total: totals(branch) }))
        .sort((a, b) => b.total - a.total || a.branch.localeCompare(b.branch))
}

// Última planilha de cada filial, dizendo se já falta importar a seguinte
export const importStatus = (equipmentRental, today) => lastPeriodByBranch(importedPeriods(equipmentRental)).map(item => {
    const isMissing = isNextMissing(item.finishPeriod, today)
    const month = new Date(nextPeriod(item).finishPeriod).toLocaleDateString('pt-BR', { month: 'long', timeZone: 'UTC' })

    return { ...item, isMissing, status: isMissing ? `Falta ${month}` : 'Em dia', until: item.finishPeriod.split('-').reverse().join('/') }
})

const alerts = [
    { report: 'divergentValue', label: 'Cobranças com valor diferente' },
    { report: 'divergentRental', label: 'Cobrados, mas fora do sistema' },
    { report: 'divergentLocal', label: 'No sistema, mas não cobrados' }
]

// O que a última planilha de cada filial tem para conferir, do maior para o menor
export const rentalAlerts = (periods, equipmentRental, equipmentHistory) => periods.flatMap(({ branch, initPeriod, finishPeriod }) => {
    const reports = rentalReport({ equipmentRental, equipmentHistory, initPeriod, finishPeriod, isSelectedPlace: (place) => place.branch === branch })
    return alerts.map(({ report, label }) => ({ branch, report, label, total: reports[report].length }))
}).filter(item => item.total > 0).sort((a, b) => b.total - a.total)
