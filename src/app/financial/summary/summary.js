'use client'

import { MissingNotice, NoRental } from "@/components/financialNotice"
import { ActionButton, Card, ListPage } from "@/components/listPage"
import PickList, { branchOptions } from "@/components/pickList"
import { byReason, changeText, chargedByBranch, disputeText, idleCosts, missingBranches, monthLines, monthName, rentalMonths, sumOf, totalsOf } from "@/utils/financial"
import { formatMoney } from "@/utils/money"
import openFinancialPdf from "@/utils/openFinancialPdf"
import Link from "next/link"
import { useMemo, useState } from "react"
import MonthChart from "./monthChart"

const MONTHS_IN_CHART = 6
const card = 'bg-white border border-tint-border rounded-xl shadow-sm'
const link = 'text-sm font-semibold text-indigo-700 hover:underline'
const line = 'flex items-center justify-between gap-3 py-2.5 border-t border-slate-100 text-[15px]'
const money = (value) => `R$ ${formatMoney(value)}`
const counted = (total, one, many) => `${total} ${total === 1 ? one : many}`
const idleNames = { Reserva: 'Na reserva', Inativo: 'Inativos não devolvidos' }

const Tile = ({ name, value, detail, color = '' }) => (
    <div className={`${card} flex-1 min-w-[200px] px-5 py-3.5`}>
        <span className="block text-sm text-slate-600">{name}</span>
        <strong className={`block my-1 text-[27px] leading-tight whitespace-nowrap ${color}`}>{value}</strong>
        <span className="block text-[13px] text-slate-600">{detail}</span>
    </div>
)

const Block = ({ title, action, wide, children }) => (
    <section className={`${card} ${wide ? 'lg:flex-[1.5]' : 'lg:flex-1'} min-w-0 px-5 py-4 flex flex-col`}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">{title}</h2>{action}</div>
        {children}
    </section>
)

export default function Summary({ equipments, equipmentRental, equipmentHistory, branch }) {
    const months = useMemo(() => rentalMonths(equipmentRental), [equipmentRental])
    const [month, setMonth] = useState(months[0]?.month)
    const [place, setPlace] = useState('')
    const inPlace = (item) => !place || item.branch === place

    // O mês escolhido e os anteriores, do mais antigo para o mais novo
    const position = months.findIndex(item => item.month === month)
    const history = useMemo(() => months.slice(position, position + MONTHS_IN_CHART).reverse()
        .map(item => ({ month: item.month, lines: monthLines(item, equipmentRental, equipmentHistory) })), [months, position, equipmentRental, equipmentHistory])

    if (months.length === 0) return <ListPage title="Resumo financeiro"><Card><NoRental></NoRental></Card></ListPage>

    const chart = history.map(item => ({ month: item.month, lines: item.lines.filter(inPlace) })).filter(item => item.lines.length > 0)
        .map(({ month, lines }) => ({ month, ...totalsOf(lines) }))
    const lines = history.at(-1).lines.filter(inPlace)
    const totals = totalsOf(lines)
    const reasons = byReason(lines)
    const byBranch = chargedByBranch(lines)
    const idle = idleCosts(equipments.filter(item => !place || item['Branch'].branch === place))
    const missing = missingBranches(months, month).filter(name => !place || name === place)
    const filialQuery = place ? `&filial=${encodeURIComponent(place)}` : ''
    const difference = totals.difference === 0 ? 'Tudo certo' : totals.difference > 0 ? 'Cobrado a mais' : 'Cobrado a menos'

    const generation = () => openFinancialPdf({
        title: 'Resumo financeiro',
        subtitle: `${monthName(month)} · ${place || 'Todas as filiais'}${missing.length > 0 ? ` · Falta a planilha de ${missing.join(', ')}` : ''}`,
        sections: [
            {
                title: 'Cobrado e esperado por mês',
                columns: [{ name: 'Mês', width: '40%' }, ...['Cobrado', 'Esperado', 'Diferença'].map(name => ({ name, width: '20%', isNumber: true }))],
                rows: chart.map(item => [monthName(item.month), ...[item.charged, item.expected, item.difference].map(formatMoney)])
            },
            {
                title: 'Cobrado por filial',
                columns: [{ name: 'Filial', width: '80%' }, { name: 'Cobrado', width: '20%', isNumber: true }],
                rows: byBranch.map(item => [item.branch, formatMoney(item.charged)]),
                total: ['Total', formatMoney(totals.charged)]
            },
            {
                title: `Por que contestar: ${disputeText(totals)}`,
                columns: [{ name: 'Motivo', width: '60%' }, { name: 'Itens', width: '20%', isNumber: true }, { name: 'Diferença', width: '20%', isNumber: true }],
                rows: reasons.map(item => [item.reason, item.total, formatMoney(item.difference)]),
                total: ['Total', totals.disputes, formatMoney(totals.difference)]
            },
            {
                title: 'Dinheiro parado hoje',
                columns: [{ name: 'Situação', width: '60%' }, { name: 'Equipamentos', width: '20%', isNumber: true }, { name: 'Por mês', width: '20%', isNumber: true }],
                rows: idle.map(item => [idleNames[item.situation], item.total, formatMoney(item.cost)]),
                total: ['Total', idle[0].total + idle[1].total, formatMoney(sumOf(idle, item => item.cost))]
            }
        ]
    })

    return (
        <ListPage title="Resumo financeiro" actions={<>
            <PickList label="Filial" options={branchOptions(branch)} value={place} onChange={setPlace}></PickList>
            <PickList label="Mês" icon="calendar" options={months.map(item => ({ value: item.month, label: monthName(item.month) }))} value={month} onChange={setMonth}></PickList>
            <ActionButton icon="report" onClick={generation}>Relatório</ActionButton>
        </>}>
            <MissingNotice month={month} branches={missing}></MissingNotice>
            <div className="mb-4 flex flex-wrap gap-4">
                <Tile name="Cobrado pela locadora" value={money(totals.charged)} detail={changeText(chart, month)}></Tile>
                <Tile name="Esperado pelo sistema" value={money(totals.expected)} detail={counted(totals.equipments, 'equipamento a pagar', 'equipamentos a pagar')}></Tile>
                <Tile name="Diferença" value={money(Math.abs(totals.difference))} detail={difference} color={totals.difference > 0 ? 'text-red-700' : totals.difference < 0 ? 'text-teal-700' : ''}></Tile>
                <Tile name="A contestar" value={counted(totals.disputes, 'item', 'itens')} detail={disputeText(totals)}></Tile>
            </div>
            <div className="mb-4 flex flex-col lg:flex-row gap-4">
                <Block title="Cobrado e esperado por mês" wide={true} action={<span className="flex gap-4 text-[13px] text-slate-600"><span className="inline-flex items-center gap-1.5"><i className="w-3 h-3 rounded-[3px] bg-indigo-600"></i>Cobrado</span><span className="inline-flex items-center gap-1.5"><i className="w-3 h-3 rounded-[3px] bg-teal-600"></i>Esperado</span></span>}>
                    <MonthChart months={chart}></MonthChart>
                </Block>
                <Block title="Dinheiro parado hoje">
                    <p className="mb-2 text-sm text-slate-600">Alugados que ninguém está usando.</p>
                    {idle.map(({ situation, total, cost }) => (
                        <div key={situation} className={line}>
                            <span>{idleNames[situation]}<span className="block text-[13px] text-slate-600">{counted(total, 'equipamento', 'equipamentos')}</span></span>
                            <span className="text-right"><strong className="block">{money(cost)}</strong>{total > 0 && (<Link href={`/equipment?situacao=${situation}${filialQuery}`} className={link}>Ver lista</Link>)}</span>
                        </div>
                    ))}
                    <div className="mt-auto pt-3 flex items-center justify-between border-t-2 border-tint-border"><strong>Por mês</strong><strong className="text-xl">{money(sumOf(idle, item => item.cost))}</strong></div>
                </Block>
            </div>
            <div className="flex flex-col lg:flex-row gap-4">
                <Block title="Cobrado por filial" wide={true}>
                    {byBranch.map(({ branch, charged }) => (
                        <div key={branch} className="min-h-9 flex items-center gap-3 text-[15px]">
                            <span className="w-32 shrink-0 truncate" title={branch}>{branch}</span>
                            <span className="flex-1 flex items-center gap-2 pr-28">
                                <span className="h-4 min-w-1 rounded-r bg-indigo-600" style={{ width: `${Math.max(0, charged) / Math.max(byBranch[0].charged, 1) * 100}%` }}></span>
                                <strong className="w-0 whitespace-nowrap">{money(charged)}</strong>
                            </span>
                        </div>
                    ))}
                    {byBranch.length === 0 && (<p className="my-6 text-center text-slate-600">Nenhuma cobrança neste mês.</p>)}
                </Block>
                <Block title="Por que contestar" action={reasons.length > 0 && (<Link href={`/financial/disputes?mes=${month}${filialQuery}`} className={link}>Ver itens</Link>)}>
                    {reasons.map(({ reason, total, difference }) => (
                        <div key={reason} className={line}>
                            <span>{reason}<span className="block text-[13px] text-slate-600">{counted(total, 'item', 'itens')}</span></span>
                            <strong className={difference < 0 ? 'text-teal-700' : ''}>{difference < 0 ? '− ' : ''}{money(Math.abs(difference))}</strong>
                        </div>
                    ))}
                    {reasons.length === 0 && (<p className="my-6 text-center text-slate-600">Nada para contestar neste mês.</p>)}
                </Block>
            </div>
        </ListPage>
    )
}
