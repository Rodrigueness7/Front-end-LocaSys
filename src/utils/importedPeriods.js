// Dias depois do fim da última planilha para avisar que falta importar a seguinte
const DAYS_TO_WARN = 30

// As planilhas já importadas, uma por filial e período, da mais recente para a mais antiga
export const importedPeriods = (equipmentRental) => {
    const periods = {}

    for (const { Branch, initPeriod, finishPeriod } of equipmentRental) {
        const key = [Branch.idBranch, initPeriod, finishPeriod].join(' ')
        periods[key] ??= { key, idBranch: Branch.idBranch, branch: Branch.branch, initPeriod: initPeriod.slice(0, 10), finishPeriod: finishPeriod.slice(0, 10), total: 0 }
        periods[key].total++
    }

    return Object.values(periods).sort((a, b) =>
        b.finishPeriod.localeCompare(a.finishPeriod) || b.initPeriod.localeCompare(a.initPeriod) || a.branch.localeCompare(b.branch))
}

export const lastPeriodByBranch = (periods) =>
    periods.filter((item, index) => periods.findIndex(other => other.idBranch === item.idBranch) === index)
        .sort((a, b) => a.branch.localeCompare(b.branch))

export const isNextMissing = (finishPeriod, today = new Date().toLocaleDateString('en-CA')) =>
    (new Date(today) - new Date(finishPeriod)) / 86400000 >= DAYS_TO_WARN

export const periodLabel = ({ initPeriod, finishPeriod }) =>
    [initPeriod, finishPeriod].map(date => date.split('-').reverse().join('/')).join(' a ')

// Período que vem depois do último importado: começa onde ele terminou e dura um mês
export const nextPeriod = ({ initPeriod, finishPeriod }) => {
    const [year, month, day] = finishPeriod.split('-').map(Number)
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
    // Fevereiro encurta o período, então o dia de início também conta: 30/01 a 28/02 continua até 30/03
    const finishDay = Math.min(lastDay, Math.max(day, Number(initPeriod.slice(8, 10))))

    return { initPeriod: finishPeriod, finishPeriod: new Date(Date.UTC(year, month, finishDay)).toISOString().slice(0, 10) }
}
