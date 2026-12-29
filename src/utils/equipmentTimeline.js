import { effectiveDay } from "./rentalReport.js"

const placeKey = (item) => [item['User']?.username, item['Sector']?.sector, item['Branch']?.branch].join('|')

// Por onde o equipamento passou, do mais recente para o mais antigo.
// Registros seguidos no mesmo lugar viram um só, porque mudar o valor, por exemplo, também grava histórico
export default function equipmentTimeline(history) {
    const steps = []
    const add = (step) => {
        if (steps.length > 0) steps.at(-1).end = step.start
        steps.push({ ...step, end: null })
    }
    const addPlace = (item, start) => add({
        id: item.idEquipmentHistory, start, key: placeKey(item),
        user: item['User']?.username ?? '', sector: item['Sector']?.sector ?? '', branch: item['Branch']?.branch ?? ''
    })

    const ordered = [...history].sort((a, b) => a.idEquipmentHistory - b.idEquipmentHistory)
    ordered.forEach((item, index) => {
        const last = steps.at(-1)

        if (item.returnDate) {
            if (last?.isReturn) return
            if (!last) addPlace(item, item.entryDate.slice(0, 10))
            // O registro da devolução traz quem estava com ele
            return add({ id: `${item.idEquipmentHistory}-return`, start: item.returnDate.slice(0, 10), isReturn: true, reason: item.reason })
        }
        if (last?.key !== placeKey(item)) addPlace(item, effectiveDay(item, ordered[index - 1]))
    })

    return steps.reverse()
}
