'use client'

import FilterBar from "@/components/filterBar"
import { MissingNotice, NoRental } from "@/components/financialNotice"
import { ActionButton, Card, ListPage } from "@/components/listPage"
import PickList from "@/components/pickList"
import Table from "@/components/table"
import useFilters from "@/components/useFilters"
import { disputeText, missingBranches, monthLines, monthName, rentalMonths, totalsOf } from "@/utils/financial"
import { formatMoney } from "@/utils/money"
import openFinancialPdf from "@/utils/openFinancialPdf"
import { useMemo, useState } from "react"

const reasonColors = {
    'Valor diferente': 'bg-amber-100 text-amber-800',
    'Fora do sistema': 'bg-red-100 text-red-800',
    'Já devolvido': 'bg-slate-100 text-slate-700',
    'Outra filial': 'bg-indigo-100 text-indigo-800',
    'Não cobrado': 'bg-teal-100 text-teal-800'
}

const columns = [
    { key: 'codProd', label: 'Código', isStrong: true },
    { key: 'equipment', label: 'Equipamento', sub: 'branch' },
    { key: 'reason', label: 'Motivo', sub: 'detail', badge: reasonColors },
    { key: 'charged', label: 'Cobrado', isMoney: true },
    { key: 'correct', label: 'Correto', isMoney: true },
    { key: 'difference', label: 'Diferença', isMoney: true, render: ({ difference }) => <strong className={difference > 0 ? 'text-red-700' : difference < 0 ? 'text-teal-700' : ''}>{formatMoney(difference)}</strong> }
]

const pdfColumns = [
    { name: 'Código', width: '10%' }, { name: 'Equipamento', width: '22%' }, { name: 'Filial', width: '14%' }, { name: 'Motivo', width: '24%' },
    { name: 'Cobrado', width: '10%', isNumber: true }, { name: 'Correto', width: '10%', isNumber: true }, { name: 'Diferença', width: '10%', isNumber: true }
]

const searchFields = ['codProd', 'equipment']
const menuFields = [{ field: 'branch', name: 'Filial' }, { field: 'reason', name: 'Motivo' }]

export default function Disputes({ equipmentRental, equipmentHistory, initialMonth, initialBranch }) {
    const months = useMemo(() => rentalMonths(equipmentRental), [equipmentRental])
    const [month, setMonth] = useState(months.some(item => item.month === initialMonth) ? initialMonth : months[0]?.month)
    const lines = useMemo(() => {
        const selected = months.find(item => item.month === month)
        return selected ? monthLines(selected, equipmentRental, equipmentHistory).filter(item => item.reason) : []
    }, [months, month, equipmentRental, equipmentHistory])

    const filters = useFilters(lines, { searchFields, menuFields, initial: { branch: initialBranch ? [initialBranch] : [] } })
    const totals = totalsOf(filters.rows)

    const generation = () => {
        if (filters.rows.length === 0) return alert('Não existe dados para gerar relatório')

        openFinancialPdf({
            title: 'Cobranças para correção',
            subtitle: `${monthName(month)} · ${disputeText(totals)}`,
            sections: [{
                columns: pdfColumns,
                rows: filters.rows.map(item => [item.codProd, item.equipment, item.branch, `${item.reason}\n${item.detail}`, ...[item.charged, item.correct, item.difference].map(formatMoney)]),
                total: ['Total', '', '', '', ...[totals.charged, totals.expected, totals.difference].map(formatMoney)]
            }]
        })
    }

    return (
        <ListPage title="A contestar" actions={months.length > 0 && (<>
            <PickList label="Mês" icon="calendar" options={months.map(item => ({ value: item.month, label: monthName(item.month) }))} value={month} onChange={setMonth}></PickList>
            <ActionButton icon="report" primary={true} onClick={generation}>PDF para a locadora</ActionButton>
        </>)}>
            {months.length > 0 && (<MissingNotice month={month} branches={missingBranches(months, month)}></MissingNotice>)}
            <Card>
                {months.length === 0 ? <NoRental></NoRental> : (<>
                    <FilterBar filters={filters} placeholder="Buscar por código ou equipamento"></FilterBar>
                    {filters.rows.length > 0 && (
                        <div className="shrink-0 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 border-b border-tint-border bg-red-50 text-[15px] text-red-900">
                            <span><strong>{filters.rows.length} {filters.rows.length === 1 ? 'item' : 'itens'}</strong> para pedir correção à locadora</span>
                            <span className="flex flex-wrap items-baseline gap-x-6">
                                <span>Cobrado a mais <strong className="ml-1 text-lg">R$ {formatMoney(totals.over)}</strong></span>
                                {totals.under > 0 && (<span className="text-teal-800">Cobrado a menos <strong className="ml-1 text-lg">R$ {formatMoney(totals.under)}</strong></span>)}
                            </span>
                        </div>
                    )}
                    <Table columns={columns} data={filters.rows}></Table>
                </>)}
            </Card>
        </ListPage>
    )
}
