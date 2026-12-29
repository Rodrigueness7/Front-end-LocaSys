'use client'
import InputForm from "@/components/InputForm";
import InputSelect from "@/components/InputSelect";
import Table from "@/components/table";
import orderData from "@/utils/orderData";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import rentalReportOptions from "@/utils/rentalReportOptions";
import { rentalReport } from "@/utils/rentalReport";
import { importedPeriods, isNextMissing, lastPeriodByBranch, periodLabel } from "@/utils/importedPeriods";
import RentalFile from "./rentalFile";

const columns = ['Código', 'Equipamento', 'Valor Cobrado', 'Valor Esperado', 'Valor', 'Filial', 'Entrada na Planilha', 'Entrada', 'Retorno na Planilha', 'Retorno', 'Usuário', 'Setor']
const money = (value) => value === '' ? '' : Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Report({ equipmentHistory, equipmentRental, branch, token }) {

    const listBranch = branch.map(item => item.branch)
    const router = useRouter()
    const [initPeriod, setInitPeriod] = useState('')
    const [finishPeriod, setFinishPeriod] = useState('')
    // Os relatórios da última busca. Fica null até a busca ser feita
    const [reports, setReports] = useState(null)
    const [selected, setSelected] = useState(rentalReportOptions[0])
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
            return alert('Não existe relátorio para essa Filial')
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



    const { sortedData, handleSort, sortColumn, sortDirection } = orderData(formatedData, sortColumnState, sortDirectionState, setSortColumnState, setSortDirectionState)

    const rows = sortedData.map(item => ({
        ...item,
        ['Valor Cobrado']: money(item['Valor Cobrado']),
        ['Valor Esperado']: money(item['Valor Esperado']),
        ['Valor']: money(item['Valor'])
    }))

    // Destaca em vermelho toda cobrança que não foi confirmada como correta
    const correctIds = new Set(reports?.equalValue.map(item => item.id))
    const tableRows = rows.map(item => correctIds.has(item.id) ? item : {
        ...item,
        ['Valor Cobrado']: <span className="font-bold text-red-700">{item['Valor Cobrado']}</span>
    })

    const generation = () => {
        if (rows.length === 0) {
            return alert(reports ? 'Não existe dados para gerar relatório' : 'Busque um período antes de gerar o relatório')
        }

        const data = rows.map(item => Object.fromEntries(columns.map(column => [column, item[column]])))
        sessionStorage.setItem('rentalReport', JSON.stringify({ title: selected.name, data }))
        window.open('/reportComparative/pdf')
    }

    return (
        <div className=" bg-gray-100 py-8 overflow-x-auto h-screen px-12 w-full">
            {lastPeriods.length > 0 && (
                <section className="ml-8 mb-6">
                    <h2 className="mb-2 text-sm font-bold text-gray-700">Última planilha importada</h2>
                    <div className="flex flex-wrap gap-3">
                        {lastPeriods.map(item => {
                            const isMissing = isNextMissing(item.finishPeriod)
                            return (
                                <button key={item.idBranch} type="button" title="Buscar essa planilha" onClick={() => searchLastPeriod(item)} className={`flex flex-col items-start gap-1 px-4 py-2 bg-white border rounded-lg text-left text-black hover:border-indigo-500 ${isMissing ? 'border-amber-600' : 'border-gray-300'}`}>
                                    <span className="font-bold">{item.branch}</span>
                                    <span className="text-sm">{periodLabel(item)}</span>
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${isMissing ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>{isMissing ? 'Falta importar o mês seguinte' : 'Em dia'}</span>
                                </button>
                            )
                        })}
                    </div>
                </section>
            )}
            <div className="ml-8 mb-6 flex flex-wrap justify-between items-center gap-4">
                <h1 className="text-2xl font-bold text-black">Conferência do aluguel</h1>
                <div className="flex flex-wrap gap-3">
                    <RentalFile token={token} branch={branch} periods={periods} onChange={() => router.refresh()}></RentalFile>
                    <button type="button" className='p-2 bg-indigo-500 rounded-lg text-white' onClick={generation}>Gerar Relatório</button>
                </div>
            </div>
            <form className="ml-8 flex relative" onSubmit={handleSearch}>
                <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Data inicial'} type={'date'} name={'initPeriod'} value={initPeriod} onchange={changeInitPeriod} required={true}></InputForm>
                <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Data final'} type={'date'} name={'finshPeriod'} value={finishPeriod} onchange={changeFinishPeriod} required={true}></InputForm>
                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Filial'} name={'branch'} datas={listBranch} value={branchSelected} onchange={changeBranch} required={true}></InputSelect>
                <div className="relative mt-9 ">
                    <input className="mr-2" type="checkbox" checked={isCheked} onChange={handleCheckboxChange}></input>
                    <label>Buscar por Matriz</label>
                </div>
                <div className="mt-2 ml-4">
                    <button type="submit" className="w-full mt-6 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 roundedw-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 ">Buscar</button>
                </div>
            </form>
            {!reports && (<p className="ml-8 text-black">Escolha o período e a filial e clique em Buscar.</p>)}
            {reports && (
                <>
                    <div className="ml-8 mb-3 grid grid-cols-2 xl:grid-cols-5 gap-3">
                        {rentalReportOptions.map(option => (
                            <button key={option.key} type="button" aria-pressed={option.key === selected.key} onClick={() => setSelected(option)} className={`flex flex-col justify-between items-start text-left px-4 py-2 rounded-lg border-2 ${option.key === selected.key ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-300 text-black hover:border-indigo-500'}`}>
                                <span className="text-2xl font-bold">{reports[option.key].length}</span>
                                <span className="text-sm">{option.name}</span>
                            </button>
                        ))}
                    </div>
                    <p className="ml-8 mb-3 px-4 py-2 rounded-lg bg-indigo-100 text-indigo-950"><strong>{selected.name}:</strong> {selected.description}</p>
                    <div className="ml-8 flex-1 h-[50%] overflow-x-auto">
                        <Table Table={'table-auto bg-white shadow-md rounded-lg w-full'} TrThead={'bg-gray-800 text-white sticky top-0 z-10 text-nowrap rounded-lg'} Th={'py-2 px-4 text-left'} TrTbody={'border-b'} Td={'py-2 px-4 text-black text-nowrap'} headers={columns} data={tableRows} attributos={columns} id={'id'} classButton={'p-2 bg-gray-900 rounded-lg text-white'} href={'#'} bt={'...'} sortColumn={sortColumn} sortDirection={sortDirection} handleSort={handleSort}></Table>
                    </div>
                    <div className="ml-8 mt-3 mb-12 text-black">{`Total de Equipamentos: ${dataReport.length}`}</div>
                </>
            )}
        </div>

    )

}
