'use client'

import FilterBar from "@/components/filterBar"
import { Card, FilterInput, ListPage } from "@/components/listPage"
import Popover from "@/components/popover"
import Table from "@/components/table"
import useFilters from "@/components/useFilters"
import logCode from "@/utils/logCode"
import { useMemo, useState } from "react"

const columns = [{ key: 'Usuário', isStrong: true }, 'Ação', 'Descrição', 'Data']
const searchFields = ['Descrição']
const menuFields = [{ field: 'Usuário' }, { field: 'Ação' }]
const toIso = (date) => date.split('/').reverse().join('-')
const toShort = (date) => date.split('-').reverse().join('/')

const periodLabel = (init, end) => {
    if (init && end) return `${toShort(init)} a ${toShort(end)}`
    if (init) return `Desde ${toShort(init)}`
    return end ? `Até ${toShort(end)}` : ''
}

export default function Logs({ data }) {
    const filters = useFilters(data, { searchFields, menuFields })
    const [codProd, setCodProd] = useState('')
    const [initDate, setInitDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const period = periodLabel(initDate, endDate)

    const rows = useMemo(() => filters.rows.filter(item =>
        (!codProd || logCode(item['Descrição']) === codProd) &&
        (!initDate || toIso(item['Data']) >= initDate) && (!endDate || toIso(item['Data']) <= endDate)
    ), [filters.rows, codProd, initDate, endDate])

    const clearPeriod = () => {
        setInitDate('')
        setEndDate('')
    }

    const extraChips = [
        ...(codProd ? [{ label: `Código ${codProd}`, onRemove: () => setCodProd('') }] : []),
        ...(period ? [{ label: period, onRemove: clearPeriod }] : [])
    ]

    const clearAll = () => {
        setCodProd('')
        clearPeriod()
    }

    return (
        <ListPage title="Log">
            <Card>
                <FilterBar filters={filters} placeholder="Buscar na descrição" total={rows.length} extraChips={extraChips} onClear={clearAll}>
                    <input type="text" inputMode="numeric" name="codProd" autoComplete="off" maxLength={10} aria-label="Código do equipamento" placeholder="Código do equipamento" value={codProd} onChange={(e) => setCodProd(e.target.value.replace(/\D/g, ''))} className={`order-first w-56 h-11 px-3.5 bg-white border rounded-[10px] text-[15px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${codProd ? 'border-indigo-600' : 'border-slate-300'}`}></input>
                    <Popover label={period || 'Período'} icon="calendar" isActive={period !== ''}>
                        <div className="p-4 flex flex-col gap-3">
                            <FilterInput label={'Data inicial'} type={'date'} width={'w-full'} name={'initDate'} value={initDate} onchange={(e) => setInitDate(e.target.value)}></FilterInput>
                            <FilterInput label={'Data final'} type={'date'} width={'w-full'} name={'endDate'} value={endDate} onchange={(e) => setEndDate(e.target.value)}></FilterInput>
                            {initDate && endDate && initDate > endDate && (<p className="text-sm text-red-700">A data inicial está depois da final.</p>)}
                        </div>
                    </Popover>
                </FilterBar>
                <Table columns={columns} data={rows}></Table>
            </Card>
        </ListPage>
    )
}
