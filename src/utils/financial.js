import { importedPeriods } from "./importedPeriods.js"
import { formatMoney } from "./money.js"
import { expectedValue, historyAt, rentalReport } from "./rentalReport.js"
import { inSituation, withCompany } from "./summary.js"

const cents = (value) => Math.round(Number(value) * 100)
export const sumOf = (items, valueOf) => items.reduce((total, item) => total + cents(valueOf(item)), 0) / 100

// A planilha pertence ao mês em que o período dela termina
const monthOf = (finishPeriod) => finishPeriod.slice(0, 7)

export const monthName = (month) => {
    const name = new Date(`${month}-01T00:00:00Z`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    return name[0].toUpperCase() + name.slice(1)
}

// Meses que têm alguma planilha, do mais recente para o mais antigo. Cada filial entra com a última planilha do mês
export const rentalMonths = (equipmentRental) => {
    const months = {}
    for (const period of importedPeriods(equipmentRental)) {
        const sheets = (months[monthOf(period.finishPeriod)] ??= [])
        if (!sheets.some(item => item.idBranch === period.idBranch)) sheets.push(period)
    }
    return Object.entries(months).map(([month, sheets]) => ({ month, sheets })).sort((a, b) => b.month.localeCompare(a.month))
}

// Filiais que já tinham planilha antes, mas não têm neste mês. Sem elas, o total do mês fica incompleto
export const missingBranches = (months, month) => {
    const has = new Set(months.find(item => item.month === month)?.sheets.map(item => item.branch))
    const before = months.filter(item => item.month < month).flatMap(item => item.sheets.map(sheet => sheet.branch))
    return [...new Set(before)].filter(branch => !has.has(branch)).sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

const line = (row, branch, reason, detail, charged, correct) => ({
    id: `${branch} ${row.id} ${reason}`, codProd: row.codProd, equipment: row.equipment, branch, reason, detail,
    charged, correct, difference: (cents(charged) - cents(correct)) / 100
})

const divergentLine = (row, branch) => {
    const charged = Number(row.charged)
    if (row.returnDate && row.expected === 0) return line(row, branch, 'Já devolvido', `Devolvido em ${row.returnDate}`, charged, 0)

    const detail = row.returnDate ? `Devolvido em ${row.returnDate}` : `Cobrado ${charged > row.expected ? 'acima' : 'abaixo'} do esperado`
    return line(row, branch, 'Valor diferente', detail, charged, row.expected)
}

// Tudo o que foi cobrado ou deveria ter sido cobrado no mês. reason fica vazio quando a cobrança está correta.
// Usa a mesma conta da tela de conferência, filial por filial
export const monthLines = ({ sheets }, equipmentRental, equipmentHistory) => {
    const results = sheets.map(sheet => ({
        sheet,
        report: rentalReport({ equipmentRental, equipmentHistory, ...sheet, isSelectedPlace: (place) => place.branch === sheet.branch })
    }))
    const notCharged = results.flatMap(({ sheet, report }) => report.divergentLocal.map(row => ({ row, branch: sheet.branch })))

    const charged = results.flatMap(({ sheet: { branch, finishPeriod }, report }) => {
        const places = new Map(historyAt(equipmentHistory, finishPeriod).map(item => [Number(item['Equipment'].codProd), item]))

        const outside = report.divergentRental.filter(row => Number(row.charged) !== 0).map(row => {
            if (!row.branch) return line(row, branch, 'Fora do sistema', 'Código não cadastrado', Number(row.charged), 0)

            // Está cadastrado em outra filial. Se lá ele aparece como não cobrado, é a mesma cobrança, e conta uma vez só
            const index = notCharged.findIndex(item => item.branch === row.branch && Number(item.row.codProd) === Number(row.codProd))
            const correct = index >= 0 ? notCharged.splice(index, 1)[0].row.expected : Math.max(0, expectedValue(places.get(Number(row.codProd)), finishPeriod))
            return line(row, branch, 'Outra filial', `No sistema está em ${row.branch}`, Number(row.charged), correct)
        })

        return [
            // A diferença de até 1 centavo é do arredondamento, então o correto é o próprio valor cobrado
            ...report.equalValue.map(row => line(row, branch, '', '', Number(row.charged), Number(row.charged))),
            ...report.divergentValue.map(row => divergentLine(row, branch)),
            ...outside
        ]
    })

    return [...charged, ...notCharged.map(({ row, branch }) => line(row, branch, 'Não cobrado', 'Está com a empresa, mas não veio na planilha', 0, row.expected))]
}

export const totalsOf = (lines) => {
    const disputes = lines.filter(item => item.reason)
    return {
        charged: sumOf(lines, item => item.charged),
        expected: sumOf(lines, item => item.correct),
        difference: sumOf(lines, item => item.difference),
        equipments: lines.filter(item => item.correct > 0).length,
        disputes: disputes.length,
        over: sumOf(disputes.filter(item => item.difference > 0), item => item.difference),
        under: -sumOf(disputes.filter(item => item.difference < 0), item => item.difference) || 0
    }
}

// Quanto cada motivo pesa, do maior para o menor
export const byReason = (lines) => [...new Set(lines.map(item => item.reason).filter(Boolean))].map(reason => {
    const items = lines.filter(item => item.reason === reason)
    return { reason, total: items.length, difference: sumOf(items, item => item.difference) }
}).sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference))

export const COST_GROUPS = ['Filial', 'Setor', 'Tipo', 'Fornecedor']

// Setores de filiais diferentes podem ter o mesmo nome, então a filial vai junto
const groupOf = {
    Filial: ({ branch }) => ({ name: branch }),
    Setor: ({ branch, sector }) => ({ name: sector || 'Sem setor', detail: branch }),
    Tipo: ({ type }) => ({ name: type }),
    Fornecedor: ({ supplier }) => ({ name: supplier })
}

const costItem = (equipment, place = equipment) => ({
    value: place.value,
    branch: place['Branch']?.branch,
    sector: place['Sector']?.sector,
    type: equipment['TypeEquipment']?.typeEquipment ?? '',
    supplier: equipment['Supplier']?.supplier ?? '',
    isIdle: ['Reserva', 'Inativo'].includes(equipment['Situation']?.situation)
})

export const currentCosts = (equipments) => withCompany(equipments).map(item => costItem(item))

// O que estava com a empresa no último dia do mês, com o valor e o lugar daquela época
export const costsAt = (month, equipments, equipmentHistory) => {
    const [year, number] = month.split('-').map(Number)
    const lastDay = new Date(Date.UTC(year, number, 0)).toISOString().slice(0, 10)
    const byId = new Map(equipments.filter(item => !item.deletedAt || item.deletedAt.slice(0, 10) > lastDay).map(item => [item.idEquipment, item]))

    return historyAt(equipmentHistory, lastDay, { withoutCode: true })
        .filter(item => !item.returnDate && byId.has(item['Equipment'].idEquipment))
        .map(item => costItem(byId.get(item['Equipment'].idEquipment), item))
}

export const costsBy = (items, group) => {
    const total = sumOf(items, item => item.value)
    const groups = new Map()
    for (const item of items) {
        const { name, detail = '' } = groupOf[group](item)
        const key = `${name}|${detail}`
        if (!groups.has(key)) groups.set(key, { id: key, name, detail, items: [] })
        groups.get(key).items.push(item)
    }

    return [...groups.values()].map(({ items, ...row }) => {
        const cost = sumOf(items, item => item.value)
        return {
            ...row, equipments: items.length, cost,
            share: total === 0 ? 0 : cost / total * 100,
            average: cost / items.length,
            idle: sumOf(items.filter(item => item.isIdle), item => item.value)
        }
    }).sort((a, b) => b.cost - a.cost || a.name.localeCompare(b.name, 'pt-BR'))
}

// Alugado que ninguém está usando
export const idleCosts = (equipments) => ['Reserva', 'Inativo'].map(situation => {
    const items = inSituation(withCompany(equipments), situation)
    return { situation, total: items.length, cost: sumOf(items, item => item.value) }
})

export const chargedByBranch = (lines) => [...new Set(lines.map(item => item.branch))]
    .map(branch => ({ branch, charged: sumOf(lines.filter(item => item.branch === branch), item => item.charged) }))
    .filter(item => item.charged !== 0)
    .sort((a, b) => b.charged - a.charged || a.branch.localeCompare(b.branch, 'pt-BR'))

export const disputeText = ({ over, under }) => {
    const parts = [over > 0 && `R$ ${formatMoney(over)} a mais`, under > 0 && `R$ ${formatMoney(under)} a menos`].filter(Boolean)
    return parts.join(' e ') || 'Nenhum valor a corrigir'
}

// Compara com o mês anterior da lista, que vai do mais antigo para o mais novo
export const changeText = (months, month) => {
    const position = months.findIndex(item => item.month === month)
    const before = months[position - 1]
    if (!before || before.charged <= 0) return 'Sem mês anterior para comparar'

    const change = Math.round((months[position].charged / before.charged - 1) * 1000) / 10
    const name = monthName(before.month).split(' ')[0].toLowerCase()
    return change === 0 ? `Igual a ${name}` : `${Math.abs(change).toLocaleString('pt-BR')}% a ${change > 0 ? 'mais' : 'menos'} que em ${name}`
}
