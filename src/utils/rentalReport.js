const REACTIVATED = 'Equipamento Reativado'

const day = (date) => date?.slice(0, 10) ?? null
const MONTH_DAYS = 30
const daysBetween = (start, end) => Math.round((new Date(day(end)) - new Date(day(start))) / 86400000)
const formatDate = (date) => date ? day(date).split('-').reverse().join('/') : ''
// createdAt tem hora, então o dia é o do computador de quem usa
const localDay = (date) => new Date(date).toLocaleDateString('en-CA')

// Dia em que cada registro do histórico passou a valer, mesmo que tenha sido digitado depois
export const effectiveDay = (item, previous) => {
    if (!previous) return day(item.entryDate)
    if (item.returnDate) return day(item.returnDate)

    // A data de reativação só serve se for posterior à devolução
    if (item.reason === REACTIVATED && day(item.entryDate) >= day(previous.returnDate)) return day(item.entryDate)
    return item.createdAt ? localDay(item.createdAt) : day(item.entryDate)
}

// Situação de cada equipamento no fim do período: valor, filial, usuário e setor da época.
// A comparação com a planilha é pelo código, então quem não tem código só entra com withoutCode
export const historyAt = (equipmentHistory, finishPeriod, { withoutCode = false } = {}) => {
    const byEquipment = {}
    for (const item of equipmentHistory) {
        if (!item['Equipment'] || (!item['Equipment'].codProd && !withoutCode)) continue
        (byEquipment[item['Equipment'].idEquipment] ??= []).push(item)
    }

    return Object.values(byEquipment).flatMap(items => {
        const ordered = [...items].sort((a, b) => a.idEquipmentHistory - b.idEquipmentHistory)
        const last = ordered.filter((item, index) => effectiveDay(item, ordered[index - 1]) <= finishPeriod).at(-1)
        return last ?? []
    })
}

// Uma planilha por filial: a do período pesquisado ou, se não houver uma igual, a mais recente dentro dele
export const rentalOfPeriod = (equipmentRental, { initPeriod, finishPeriod, isSelectedPlace }) => {
    const inPeriod = equipmentRental.filter(item =>
        isSelectedPlace(item['Branch']) && day(item.initPeriod) <= finishPeriod && day(item.finishPeriod) >= initPeriod)
    const key = (item) => `${day(item.finishPeriod)} ${day(item.initPeriod)}`
    const searched = `${finishPeriod} ${initPeriod}`

    const chosen = {}
    for (const item of inPeriod) {
        const branch = item['Branch'].branch
        if (chosen[branch] === searched) continue
        if (key(item) === searched || !chosen[branch] || key(item) > chosen[branch]) chosen[branch] = key(item)
    }
    return inPeriod.filter(item => key(item) === chosen[item['Branch'].branch])
}

// Dias que a locadora cobra: mês de 30 dias que termina no fim da planilha, sem contar o dia da entrada nem o da devolução.
// Devolução feita depois de o mês anterior já ter sido cobrado dá um número negativo, que é o crédito
export const chargedDays = ({ entryDate, returnDate }, finishPeriod) => {
    const afterEntry = Math.min(MONTH_DAYS, daysBetween(entryDate, finishPeriod))
    if (!returnDate) return afterEntry

    const beforeReturn = MONTH_DAYS - 1 - daysBetween(returnDate, finishPeriod)
    return afterEntry + beforeReturn - MONTH_DAYS
}

export const expectedValue = (local, finishPeriod) =>
    Math.round(Number(local.value) / MONTH_DAYS * chargedDays(local, finishPeriod) * 100) / 100

const toRow = (id, rental, local, expected = '') => ({
    id,
    codProd: rental?.codProd ?? local?.['Equipment'].codProd,
    equipment: rental?.description ?? local?.['Equipment'].equipment ?? '',
    charged: rental?.value ?? '',
    value: local?.value ?? '',
    expected,
    branch: local?.['Branch'].branch ?? '',
    rentalEntryDate: formatDate(rental?.init),
    entryDate: formatDate(local?.entryDate),
    rentalReturnDate: formatDate(rental?.finish),
    returnDate: formatDate(local?.returnDate),
    user: local?.['User']?.username ?? '',
    sector: local?.['Sector']?.sector ?? ''
})

// Cobrado a R$ 0,00 e fora do sistema: não custa nada, então vai para o fim da lista
const isFree = (row) => Number(row.charged) === 0 && row.expected === ''

// Compara a planilha da locadora com o que estava no sistema no mesmo período e na mesma filial (ou matriz)
export const rentalReport = ({ equipmentRental, equipmentHistory, initPeriod, finishPeriod, isSelectedPlace }) => {
    const rentals = rentalOfPeriod(equipmentRental, { initPeriod, finishPeriod, isSelectedPlace })
    const history = historyAt(equipmentHistory, finishPeriod)
    const byCode = (items) => new Map(items.map(item => [Number(item['Equipment'].codProd), item]))

    const inPlace = history.filter(item => isSelectedPlace(item['Branch']))
    // Estava com a empresa em algum dia do período. Inativo continua entrando, pois só a devolução encerra o aluguel
    const inUse = inPlace.filter(item => day(item.entryDate) <= finishPeriod && (!item.returnDate || day(item.returnDate) >= initPeriod))

    const anywhere = byCode(history)
    const localByCode = byCode(inPlace)
    const inUseByCode = byCode(inUse)
    const rentalCodes = new Set(rentals.map(item => Number(item.codProd)))

    const compared = (item) => localByCode.get(Number(item.codProd))
    // Devolvido antes do período não deve ser cobrado, mas o crédito dele pode vir em uma planilha seguinte
    const expectedOf = (item) => inUseByCode.has(Number(item.codProd)) || Number(item.value) < 0
        ? expectedValue(compared(item), day(item.finishPeriod))
        : 0
    const comparable = rentals.filter(compared)
    // Aceita 1 centavo de diferença, por causa do arredondamento da conta proporcional
    const sameValue = (item) => Math.abs(Number(item.value) - expectedOf(item)) < 0.015
    const rentalRow = (item, local) => toRow(item.idEquipmentRental, item, local, compared(item) ? expectedOf(item) : '')
    const comparableRow = (item) => rentalRow(item, compared(item))
    const finishOf = (branch) => day(rentals.find(item => item['Branch'].branch === branch)?.finishPeriod) ?? finishPeriod

    return {
        hasRental: rentals.length > 0,
        // Primeiro os que não têm dados no sistema, e por último os que não custam nada
        comparative: rentals.map(item => rentalRow(item, compared(item)))
            .sort((a, b) => isFree(a) - isFree(b) || (a.value !== '') - (b.value !== '')),
        equalValue: comparable.filter(sameValue).map(comparableRow),
        divergentValue: comparable.filter(item => !sameValue(item)).map(comparableRow),
        // Quem não tem nenhum dia a cobrar (entrou no último dia, por exemplo) pode mesmo não vir na planilha
        divergentLocal: inUse.filter(item => !rentalCodes.has(Number(item['Equipment'].codProd)) && chargedDays(item, finishOf(item['Branch'].branch)) !== 0)
            .map(item => toRow(item.idEquipmentHistory, null, item, expectedValue(item, finishOf(item['Branch'].branch)))),
        // Se o equipamento existe em outra filial, mostra onde ele está
        divergentRental: rentals.filter(item => !localByCode.has(Number(item.codProd)))
            .map(item => rentalRow(item, anywhere.get(Number(item.codProd))))
            .sort((a, b) => isFree(a) - isFree(b))
    }
}
