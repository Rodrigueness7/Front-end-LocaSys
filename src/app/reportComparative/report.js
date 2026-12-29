'use client'
import { ActionButton, Card, FilterInput, FilterSelect, Filters, ListPage } from "@/components/listPage";
import Table from "@/components/table";
import orderData from "@/utils/orderData";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import rentalReportOptions from "@/utils/rentalReportOptions";
import { rentalReport } from "@/utils/rentalReport";
import { importedPeriods, isNextMissing, lastPeriodByBranch, periodLabel } from "@/utils/importedPeriods";
import RentalFile from "./rentalFile";

const pdfColumns = ['Código', 'Equipamento', 'Valor Cobrado', 'Valor Esperado', 'Valor', 'Filial', 'Entrada na Planilha', 'Entrada', 'Retorno na Planilha', 'Retorno', 'Usuário', 'Setor']
const money = (value) => value === '' ? '' : Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Report({ equipmentHistory, equipmentRental, branch, token, initialBranch, initialReport }) {

    const listBranch = branch.map(item => item.branch)
    const router = useRouter()
    const [initPeriod, setInitPeriod] = useState('')
    const [finishPeriod, setFinishPeriod] = useState('')
    // Os relatórios da última busca. Fica null até a busca ser feita
    const [reports, setReports] = useState(null)
    const [selected, setSelected] = useState(rentalReportOptions.find(option => option.key === initialReport) ?? rentalReportOptions[0])
    // A tabela acompanha o relatório escolhido, sem precisar buscar de novo
    const dataReport = reports?.[selected.key] ?? []
    const [branchSelected, setBranchSelected] = useState('')
    const [isCheked, setIsChecked] = useState(false)
    const [sortColumnState, setSortColumnState] = useState('')
    const [sortDirectionState, setSortDirectionState] = useState('asc')


    const periods = useMemo(() => importedPeriods(equipmentRental), [equipmentRental])
    const lastPeriods = lastPeriodByBranch(periods).filter(item => listBranch.includes(item.branch))

    // Depois de importar ou excluir, o resultado da busca anterior não vale mais
    useEffect(() => {
        setReports(null)
    }, [equipmentRental])

    if (equipmentRental.message) {
        router.push('/login')
    }


    const changeInitPeriod = (e) => {
        setInitPeriod(e.target.value)
        setReports(null)
    }

    const changeFinishPeriod = (e) => {
        setFinishPeriod(e.target.value)
        setReports(null)
    }

    const changeBranch = (e) => {
        setBranchSelected(e.target.value)
        setReports(null)
    }

    const handleCheckboxChange = (e) => {
        setIsChecked(prev => !prev)
        setReports(null)
    }



    const search = (filters) => {
        if (!equipmentRental.some(item => item['Branch'].branch === filters.branch)) {
            return alert('Não existe relatório para essa Filial')
        }

        const headquarter = branch.find(item => item.branch === filters.branch).headquarter
        const data = rentalReport({
            equipmentRental,
            equipmentHistory,
            initPeriod: filters.initPeriod,
            finishPeriod: filters.finishPeriod,
            isSelectedPlace: (place) => filters.byHeadquarter ? place.headquarter === headquarter : place.branch === filters.branch
        })

        if (!data.hasRental) {
            return alert('Não há dados para esse periodo')
        }

        setReports(data)
    }

    const handleSearch = (e) => {
        e.preventDefault()
        search({ branch: branchSelected, initPeriod, finishPeriod, byHeadquarter: isCheked })
    }

    // O cartão da filial já preenche os campos e busca a última planilha dela
    const searchLastPeriod = (item) => {
        setBranchSelected(item.branch)
        setInitPeriod(item.initPeriod)
        setFinishPeriod(item.finishPeriod)
        setIsChecked(false)
        search({ ...item, byHeadquarter: false })
    }

    useEffect(() => {
        const item = lastPeriods.find(period => period.branch === initialBranch)
        if (item) searchLastPeriod(item)
        // Só na abertura da tela
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const formatedData = dataReport.map(item => {
        return {
            ['id']: item.id,
            ['Código']: item.codProd,
            ['Equipamento']: item.equipment,
            ['Valor Cobrado']: item.charged,
            ['Entrada na Planilha']: item.rentalEntryDate,
            ['Retorno na Planilha']: item.rentalReturnDate,
            ['Usuário']: item.user,
            ['Retorno']: item.returnDate,
            ['Setor']: item.sector,
            ['Valor Esperado']: item.expected,
            ['Valor']: item.value,
            ['Entrada']: item.entryDate,
            ['Filial']: item.branch
        }

    })



    const sort = orderData(formatedData, sortColumnState, sortDirectionState, setSortColumnState, setSortDirectionState)

    const rows = sort.sortedData.map(item => ({
        ...item,
        ['Valor Cobrado']: money(item['Valor Cobrado']),
        ['Valor Esperado']: money(item['Valor Esperado']),
        ['Valor']: money(item['Valor'])
    }))

    // Destaca em vermelho toda cobrança que não foi confirmada como correta. Item sem custo e fora do sistema não é problema
    const correctIds = new Set(reports?.equalValue.map(item => item.id))
    const isWrong = (row) => !correctIds.has(row.id) && (Number(row['Valor Cobrado']) !== 0 || row['Valor Esperado'] !== '')
    const columns = [
        { key: 'Código', isStrong: true },
        'Equipamento',
        { key: 'Valor Cobrado', isMoney: true, render: row => <span className={isWrong(row) ? 'font-bold text-red-700' : ''}>{money(row['Valor Cobrado'])}</span> },
        { key: 'Valor Esperado', isMoney: true },
        { key: 'Valor', isMoney: true },
        { key: 'Usuário', sub: 'Setor' },
        'Filial',
        { key: 'Entrada', sub: 'Retorno', subLabel: 'Retorno: ' },
        { key: 'Entrada na Planilha', sub: 'Retorno na Planilha', subLabel: 'Retorno: ' }
    ]

    const generation = () => {
        if (rows.length === 0) {
            return alert(reports ? 'Não existe dados para gerar relatório' : 'Busque um período antes de gerar o relatório')
        }

        const data = rows.map(item => Object.fromEntries(pdfColumns.map(column => [column, item[column]])))
        sessionStorage.setItem('rentalReport', JSON.stringify({ title: selected.name, data }))
        window.open('/reportComparative/pdf')
    }

    return (
        <ListPage title="Conferência do aluguel" actions={<><RentalFile token={token} branch={branch} periods={periods} onChange={() => router.refresh()}></RentalFile><ActionButton icon="report" primary={true} onClick={generation}>Relatório</ActionButton></>}>
            {lastPeriods.length > 0 && (
                <section className="mb-3 flex flex-wrap items-center gap-3">
                    <h2 className="text-sm font-bold text-gray-700">Última planilha<br></br>importada</h2>
                    <div className="flex flex-wrap gap-3">
                        {lastPeriods.map(item => {
                            const isMissing = isNextMissing(item.finishPeriod)
                            return (
                                <button key={item.idBranch} type="button" title="Buscar essa planilha" onClick={() => searchLastPeriod(item)} className={`flex flex-col items-start px-4 py-1.5 bg-white border rounded-xl text-left hover:border-indigo-500 ${isMissing ? 'border-amber-600' : 'border-gray-300'}`}>
                                    <span className="flex items-center gap-2 font-bold">{item.branch}<span className={`px-2 py-0.5 rounded text-xs font-bold ${isMissing ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>{isMissing ? 'Falta importar o mês seguinte' : 'Em dia'}</span></span>
                                    <span className="text-sm">{periodLabel(item)}</span>
                                </button>
                            )
                        })}
                    </div>
                </section>
            )}
            {reports && (
                <div className="mb-3 grid grid-cols-2 xl:grid-cols-5 gap-3">
                    {rentalReportOptions.map(option => (
                        <button key={option.key} type="button" aria-pressed={option.key === selected.key} onClick={() => setSelected(option)} className={`flex items-center gap-3 min-h-14 text-left px-4 py-2 rounded-xl border ${option.key === selected.key ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500'}`}>
                            <span className="text-2xl font-bold">{reports[option.key].length}</span>
                            <span className="text-sm leading-tight">{option.name}</span>
                        </button>
                    ))}
                </div>
            )}
            <Card>
                <Filters onSubmit={handleSearch}>
                    <FilterSelect label={'Filial'} name={'branch'} datas={listBranch} value={branchSelected} onchange={changeBranch} required={true}></FilterSelect>
                    <FilterInput label={'Data inicial'} type={'date'} name={'initPeriod'} value={initPeriod} onchange={changeInitPeriod} required={true}></FilterInput>
                    <FilterInput label={'Data final'} type={'date'} name={'finshPeriod'} value={finishPeriod} onchange={changeFinishPeriod} required={true}></FilterInput>
                    <label className="flex items-center gap-2 h-11 text-[15px]"><input type="checkbox" className="w-[18px] h-[18px] accent-indigo-600" checked={isCheked} onChange={handleCheckboxChange}></input>Buscar por matriz</label>
                </Filters>
                {reports ? (
                    <>
                        <p className="shrink-0 px-4 py-2 bg-indigo-50 border-b border-slate-200 text-[15px] text-indigo-950"><strong>{selected.name}:</strong> {selected.description}</p>
                        <Table columns={columns} data={formatedData} sort={sort}></Table>
                    </>
                ) : (<p className="px-4 py-10 text-center text-slate-600">Escolha o período e a filial e clique em Buscar.</p>)}
            </Card>
        </ListPage>
    )
}
