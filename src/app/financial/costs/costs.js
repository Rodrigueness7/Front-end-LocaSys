'use client'

import { ActionButton, Card, ListPage } from "@/components/listPage"
import PickList, { branchOptions } from "@/components/pickList"
import Table from "@/components/table"
import { COST_GROUPS, costsAt, costsBy, currentCosts, monthName, rentalMonths, sumOf } from "@/utils/financial"
import { formatMoney } from "@/utils/money"
import openFinancialPdf from "@/utils/openFinancialPdf"
import { useMemo, useState } from "react"

const TODAY = ''
const percent = (value) => `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`

const Share = ({ share }) => (
    <span className="flex items-center gap-3">
        <span className="w-36 h-2.5 rounded-full bg-indigo-100"><span className="block h-2.5 rounded-full bg-indigo-600" style={{ width: `${share}%` }}></span></span>
        <span className="tabular-nums">{percent(share)}</span>
    </span>
)

export default function Costs({ equipments, equipmentRental, equipmentHistory, branch }) {
    const [month, setMonth] = useState(TODAY)
    const [place, setPlace] = useState('')
    const [group, setGroup] = useState(COST_GROUPS[0])
    const months = useMemo(() => rentalMonths(equipmentRental), [equipmentRental])

    const items = useMemo(() => {
        const all = month === TODAY ? currentCosts(equipments) : costsAt(month, equipments, equipmentHistory)
        return all.filter(item => !place || item.branch === place)
    }, [month, place, equipments, equipmentHistory])
    const rows = useMemo(() => costsBy(items, group), [items, group])

    const total = rows.length > 0 ? {
        name: 'Total', equipments: items.length, cost: sumOf(items, item => item.value), share: 100,
        average: sumOf(items, item => item.value) / items.length, idle: sumOf(rows, item => item.idle)
    } : null

    // O histórico não guarda a situação, então o que está parado só dá para saber hoje
    const hasIdle = month === TODAY
    const columns = [
        { key: 'name', label: group, sub: 'detail', isStrong: true },
        { key: 'equipments', label: 'Equipamentos', isNumber: true },
        { key: 'cost', label: 'Aluguel por mês', isMoney: true, isStrong: true },
        { key: 'share', label: 'Parte do total', render: row => <Share share={row.share}></Share> },
        { key: 'average', label: 'Média por equipamento', isMoney: true },
        ...(hasIdle ? [{ key: 'idle', label: 'Parado', isMoney: true }] : [])
    ]

    const generation = () => {
        if (!total) return alert('Não existe dados para gerar relatório')

        const values = (row) => [row.detail ? `${row.name} (${row.detail})` : row.name, row.equipments, formatMoney(row.cost), percent(row.share), formatMoney(row.average), ...(hasIdle ? [formatMoney(row.idle)] : [])]
        openFinancialPdf({
            title: `Custos por ${group.toLowerCase()}`,
            subtitle: `${hasIdle ? 'Equipamentos de hoje' : monthName(month)} · ${place || 'Todas as filiais'}`,
            sections: [{
                columns: [
                    { name: group, width: hasIdle ? '30%' : '44%' }, { name: 'Equipamentos', width: '14%', isNumber: true }, { name: 'Aluguel por mês', width: '16%', isNumber: true },
                    { name: 'Parte', width: '10%', isNumber: true }, { name: 'Média', width: '16%', isNumber: true }, { name: 'Parado', width: '14%', isNumber: true }
                ].slice(0, hasIdle ? 6 : 5),
                rows: rows.map(values),
                total: values(total)
            }]
        })
    }

    return (
        <ListPage title="Custos" actions={<>
            <PickList label="Mês" icon="calendar" options={[{ value: TODAY, label: 'Hoje' }, ...months.map(item => ({ value: item.month, label: monthName(item.month) }))]} value={month} onChange={setMonth}></PickList>
            <ActionButton icon="report" onClick={generation}>Relatório</ActionButton>
        </>}>
            <Card>
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 p-4 border-b border-tint-border">
                    <div role="group" aria-label="Ver por" className="flex flex-wrap items-center gap-3">
                        <strong className="text-[15px] text-slate-700">Ver por</strong>
                        <div className="inline-flex divide-x divide-slate-200 border border-slate-300 rounded-[10px] overflow-hidden">
                            {COST_GROUPS.map(name => (
                                <button key={name} type="button" aria-pressed={name === group} onClick={() => setGroup(name)} className={`h-[42px] px-4 text-[15px] font-semibold ${name === group ? 'bg-indigo-50 text-indigo-800' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{name}</button>
                            ))}
                        </div>
                    </div>
                    <PickList label="Filial" options={branchOptions(branch)} value={place} onChange={setPlace}></PickList>
                </div>
                <Table key={group} columns={columns} data={rows} total={total}></Table>
            </Card>
        </ListPage>
    )
}
