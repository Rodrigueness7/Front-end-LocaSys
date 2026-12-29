const REACTIVATED = 'Equipamento Reativado'

const day = (date) => date?.slice(0, 10) ?? null
const formatDate = (date) => date ? day(date).split('-').reverse().join('/') : ''
// createdAt tem hora, então o dia é o do computador de quem usa
const localDay = (date) => new Date(date).toLocaleDateString('en-CA')

// Dia em que cada registro do histórico passou a valer, mesmo que tenha sido digitado depois
const effectiveDay = (item, previous) => {
    if (!previous) return day(item.entryDate)
    if (item.returnDate) return day(item.returnDate)

    // A data de reativação só serve se for posterior à devolução
    if (item.reason === REACTIVATED && day(item.entryDate) >= day(previous.returnDate)) return day(item.entryDate)
    return item.createdAt ? localDay(item.createdAt) : day(item.entryDate)
}

// Situação de cada equipamento no fim do período: valor, filial, usuário e setor da época
export const historyAt = (equipmentHistory, finishPeriod) => {
    const byEquipment = {}
    for (const item of equipmentHistory) {
        if (!item['Equipment']?.codProd) continue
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

const toRow = (id, rental, local) => ({
    id,
    codProd: rental?.codProd ?? local['Equipment'].codProd,
    equipment: rental?.description ?? local['Equipment'].equipment,
    valueKm: rental?.value ?? '',
    value: local?.value ?? '',
    branch: local?.['Branch'].branch ?? '',
    entryDateKM: formatDate(rental?.init),
    entryDate: formatDate(local?.entryDate),
    returnDateKM: formatDate(rental?.finish),
    returnDate: formatDate(local?.returnDate),
    user: local?.['User']?.username ?? '',
    sector: local?.['Sector']?.sector ?? ''
})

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

    const comparable = rentals.filter(item => inUseByCode.has(Number(item.codProd)))
    const sameValue = (item) => Number(item.value) === Number(inUseByCode.get(Number(item.codProd)).value)
    const rentalRow = (item, local) => toRow(item.idEquipmentRental, item, local)
    const comparableRow = (item) => rentalRow(item, inUseByCode.get(Number(item.codProd)))

    return {
        hasRental: rentals.length > 0,
        // Os que não têm dados no sistema aparecem primeiro
        comparative: rentals.map(item => rentalRow(item, localByCode.get(Number(item.codProd))))
            .sort((a, b) => (a.value !== '') - (b.value !== '')),
        equalValue: comparable.filter(sameValue).map(comparableRow),
        divergentValue: comparable.filter(item => !sameValue(item)).map(comparableRow),
        divergentLocal: inUse.filter(item => !rentalCodes.has(Number(item['Equipment'].codProd)))
            .map(item => toRow(item.idEquipmentHistory, null, item)),
        // Se o equipamento existe em outra filial, mostra onde ele está
        divergentRental: rentals.filter(item => !localByCode.has(Number(item.codProd)))
            .map(item => rentalRow(item, anywhere.get(Number(item.codProd))))
    }
}
