'use client'
import Icon from "@/components/icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import orderData from "@/utils/orderData";

const ROWS_PER_PAGE = 20
const cell = 'px-4 py-2 text-[15px] align-middle whitespace-nowrap'
const pageButton = 'h-10 px-4 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40'

const editButton = 'inline-flex items-center gap-1.5 h-9 px-3 bg-white border border-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-100'
const editLabel = <><Icon name="edit" className="w-4 h-4"></Icon>Editar</>

const isEmpty = (value) => value === null || value === undefined || value === ''
const money = (value) => Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function Content({ column, row }) {
    const { key, sub, subLabel = '', render, badge, isMoney, empty } = column
    const value = row[key]
    const hasSub = sub && !isEmpty(row[sub])

    let main = value
    if (render) main = render(row)
    else if (isEmpty(value)) main = <span className="text-slate-500">{empty ?? (hasSub ? '—' : '')}</span>
    else if (badge) main = <span className={`px-2.5 py-1 rounded-full text-[13px] font-semibold ${badge[value] ?? 'bg-slate-100 text-slate-700'}`}>{value}</span>
    else if (isMoney) main = money(value)

    return (
        <>
            {main}
            {hasSub && (<span className="block mt-0.5 text-[13px] font-normal text-slate-500">{subLabel}{row[sub]}</span>)}
        </>
    )
}

// columns: nome do campo ou { key, label, sub, subLabel, isMoney, isNumber, isStrong, badge, render, empty }.
//   sub é um segundo campo, mostrado em letra menor embaixo do principal
// sort: só para a tela que também precisa dos dados ordenados (resultado de orderData). Sem ele, a tabela ordena sozinha
// onCheckAll: recebe os ids da página e se é para marcar ou desmarcar
// total: linha do fim da tabela, com os mesmos campos das outras
// href: endereço da edição. onEdit: recebe a linha, para editar em uma janela. Sem nenhum dos dois, não há o botão Editar
export default function Table({ columns, data, id = 'id', index = false, href, onEdit, checkedRows, onCheck, onCheckAll, sort, total }) {
    const [ownColumn, setOwnColumn] = useState('')
    const [ownDirection, setOwnDirection] = useState('asc')
    const ownSort = orderData(data, ownColumn, ownDirection, setOwnColumn, setOwnDirection)
    const { sortedData, handleSort, sortColumn, sortDirection } = sort ?? ownSort
    const [currentPage, setCurrentPage] = useState(1)
    const scrollArea = useRef(null)

    useEffect(() => {
        setCurrentPage(1)
    }, [data, sortColumn, sortDirection])

    // Coluna sem nenhum dado fica escondida, para a tabela caber na tela
    const visible = columns
        .map(column => typeof column === 'string' ? { key: column } : column)
        .filter(({ key, sub }) => data.length === 0 || data.some(row => !isEmpty(row[key]) || !isEmpty(row[sub])))

    const totalPages = Math.max(1, Math.ceil(sortedData.length / ROWS_PER_PAGE))
    const page = Math.min(currentPage, totalPages)

    // Ao trocar de página, volta para a primeira linha
    useEffect(() => {
        scrollArea.current.scrollTop = 0
    }, [page])

    const rows = sortedData.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE)
    const pageIds = rows.map(row => row[id])
    const isPageChecked = Boolean(onCheck) && pageIds.length > 0 && pageIds.every(item => checkedRows.includes(item))
    const editUrl = (row) => `${href}/${index ? row[id].slice(0, row[id].indexOf('-')) : row[id]}`

    return (
        <>
            <div ref={scrollArea} className="flex-auto min-h-0 overflow-auto">
                <table className="w-full text-slate-700">
                    <thead className="sticky top-0 z-10 bg-tint-head shadow-[inset_0_-1px_0_#cbd5e1]">
                        <tr>
                            {onCheck && (<th scope="col" className="pl-4 w-10"><input type="checkbox" aria-label="Marcar todos desta página" title="Marcar todos desta página" className="block w-[18px] h-[18px] accent-indigo-600" checked={isPageChecked} onChange={() => onCheckAll(pageIds, !isPageChecked)}></input></th>)}
                            {visible.map(({ key, label = key, isMoney, isNumber }) => (
                                <th key={key} scope="col" aria-sort={sortColumn === key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined} className={`px-4 py-3.5 text-[13px] font-semibold whitespace-nowrap text-tint-text ${isMoney || isNumber ? 'text-right' : 'text-left'}`}>
                                    <button type="button" title={`Ordenar por ${label}`} onClick={() => handleSort(key)} className="font-semibold hover:text-slate-900">
                                        {label}{sortColumn === key ? (sortDirection === 'asc' ? ' ▲' : ' ▼') : ''}
                                    </button>
                                </th>
                            ))}
                            {(href || onEdit) && (<th scope="col" className="px-4 py-3.5 text-[13px] font-semibold text-right text-tint-text">Ações</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(row => (
                            <tr key={row[id]} className="h-14 border-b border-slate-100 last:border-0 hover:bg-slate-50 has-[input:checked]:bg-indigo-50/60">
                                {onCheck && (<td className="pl-4"><input type="checkbox" aria-label="Marcar" className="block w-[18px] h-[18px] accent-indigo-600" checked={checkedRows.includes(row[id])} onChange={() => onCheck(row[id])}></input></td>)}
                                {visible.map(column => (
                                    <td key={column.key} className={`${cell} ${column.isMoney || column.isNumber ? 'text-right tabular-nums' : ''} ${column.isStrong ? 'font-semibold text-slate-900' : ''}`}><Content column={column} row={row}></Content></td>
                                ))}
                                {(href || onEdit) && (<td className={`${cell} text-right`}>{href ? <Link href={editUrl(row)} className={editButton}>{editLabel}</Link> : <button type="button" onClick={() => onEdit(row)} className={editButton}>{editLabel}</button>}</td>)}
                            </tr>
                        ))}
                    </tbody>
                    {total && (
                        <tfoot className="sticky bottom-0 bg-tint-page shadow-[inset_0_1px_0_#cbd5e1]">
                            <tr className="h-14 font-bold text-slate-900">
                                {visible.map(column => (
                                    <td key={column.key} className={`${cell} ${column.isMoney || column.isNumber ? 'text-right tabular-nums' : ''}`}><Content column={column} row={total}></Content></td>
                                ))}
                            </tr>
                        </tfoot>
                    )}
                </table>
                {rows.length === 0 && (<p className="px-4 py-10 text-center text-slate-600">Nenhum registro encontrado.</p>)}
            </div>
            <div className="shrink-0 flex flex-wrap justify-between items-center gap-x-4 gap-y-2 px-4 py-3 border-t border-slate-200 text-sm text-slate-600">
                <span>{`${sortedData.length} ${sortedData.length === 1 ? 'registro' : 'registros'}`}</span>
                <div className="flex items-center gap-3">
                    <button type="button" disabled={page <= 1} onClick={() => setCurrentPage(page - 1)} className={pageButton}>Anterior</button>
                    <span className="tabular-nums">{page} / {totalPages}</span>
                    <button type="button" disabled={page >= totalPages} onClick={() => setCurrentPage(page + 1)} className={pageButton}>Próxima</button>
                </div>
            </div>
        </>
    )
}
