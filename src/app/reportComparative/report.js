'use client'
import InputForm from "@/components/InputForm";
import InputSelect from "@/components/InputSelect";
import Table from "@/components/table";
import orderData from "@/utils/orderData";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import optionsReport from "@/utils/optionsReport";
import { rentalReport } from "@/utils/rentalReport";

export default function Report({ equipmentHistory, equipmentRental, branch }) {

    const listBranch = branch.map(item => item.branch)
    const router = useRouter()
    const [initPeriod, setInitPeriod] = useState('')
    const [finishPeriod, setFinishPeriod] = useState('')
    // Os 5 relatórios da última busca, na mesma ordem de optionsReport. Fica null até a busca ser feita
    const [reports, setReports] = useState(null)
    const [report, setReport] = useState(optionsReport[0])
    // A tabela acompanha o relatório escolhido, sem precisar buscar de novo
    const dataReport = useMemo(() => reports?.[optionsReport.indexOf(report)] ?? [], [reports, report])
    const [branchSelected, setBranchSelected] = useState('')
    const [isCheked, setIsChecked] = useState(false)
    const [sortColumnState, setSortColumnState] = useState('')
    const [sortDirectionState, setSortDirectionState] = useState('asc')


    const period = Object.values(equipmentRental.reduce((acc, item) => {
        const branch = item['Branch'].branch

        if (!acc[branch] || item.idEquipmentRental > acc[branch].idEquipmentRental) {
            acc[branch] = item
        }
        return acc;
    }, {})
    )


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

    const changeReport = (e) => {
        setReport(e.target.value)
    }

    const changeBranch = (e) => {
        setBranchSelected(e.target.value)
        setReports(null)
    }

    const handleCheckboxChange = (e) => {
        setIsChecked(prev => !prev)
        setReports(null)
    }



    const search = (e) => {
        e.preventDefault()

        if (!equipmentRental.some(item => item['Branch'].branch === branchSelected)) {
            return alert('Não existe relátorio para essa Filial')
        }

        const headquarter = branch.find(item => item.branch === branchSelected).headquarter
        const data = rentalReport({
            equipmentRental,
            equipmentHistory,
            initPeriod,
            finishPeriod,
            isSelectedPlace: (place) => isCheked ? place.headquarter === headquarter : place.branch === branchSelected
        })

        if (!data.hasRental) {
            return alert('Não há dados para esse periodo')
        }

        setReports([data.comparative, data.equalValue, data.divergentValue, data.divergentLocal, data.divergentRental])
    }


    const generation = async (e) => {
        e.preventDefault()
        sessionStorage.setItem('equipments', JSON.stringify(dataReport))
        if (report == optionsReport[0]) {
            if (dataReport.length <= 0) {
                return alert('Não existe dados para gerar relatório')
            }
            window.open('/reportComparative/comparativeEquipment')
        } else if (report == optionsReport[1]) {
            sessionStorage.setItem('comparativeValue', JSON.stringify(dataComparativeValue))
            if (dataComparativeValue.length <= 0) {
                return alert('Não existe valores iguais para gerar relatório')
            }
            window.open('/reportComparative/comparativeValue')
        } else if (report == optionsReport[2]) {
            sessionStorage.setItem('divergetValue', JSON.stringify(dataDivergentValue))
            if (dataDivergentValue.length <= 0) {
                return alert('Não existe valores divergente para gerar relatório')
            }
            window.open('/reportComparative/divergentValue')
        } else if (report == optionsReport[3]) {
            sessionStorage.setItem('divergentEquipment', JSON.stringify(dataDivergentEquipment))
            if (dataDivergentEquipment.length <= 0) {
                return alert('Não existe equipamentos divergentes para gerar relatório')
            }
            window.open('/reportComparative/divergentEquipment')
        } else if (report == optionsReport[4]) {
            sessionStorage.setItem('equipmentRentalDivergent', JSON.stringify(dataDivergentEquipmentRental))
            if (dataDivergentEquipmentRental.length <= 0) {
                return alert('Não existe equipamentos divergentes para gerar relatório')
            }
            window.open('/reportComparative/equipmentRentalDivergent')
        }

    }

    const formatedData = dataReport.map(item => {
        return {
            ['id']: item.id,
            ['Código']: item.codProd,
            ['Equipamento']: item.equipment,
            ['Valor K&M']: item.valueKm,
            ['Entrada K&M']: item.entryDateKM,
            ['Retorno K&M']: item.returnDateKM,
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

    console.log('sortedData', sortedData.length)

    return (
        <div className=" bg-gray-100 py-8 overflow-x-auto h-screen px-12 w-full">
            <div className="flex justify-between mb-8 lg:px-8 sm:px-8 w-full ">
                <div className="mt-8">
                    <button className='p-2 bg-indigo-500 rounded-lg text-white' onClick={generation}>Gerar Relatório</button>
                </div>
                {period.length > 0 && (
                    <div className="flex flex-col bg-indigo-400 text-white p-5 rounded-lg">
                        {period.map(i => (
                            <div key={i.idEquipmentRental} >{`Última importação Filial ${i['Branch'].branch}: ${new Date(i.initPeriod).toLocaleDateString('pt-br', { timeZone: 'UTC' })} à ${new Date(i.finishPeriod).toLocaleDateString('pt-br', { timeZone: 'UTC' })} `}</div>
                        ))}
                    </div>
                )}
            </div>
            <form className="ml-8 flex relative" onSubmit={search}>
                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Relatório'} name={'report'} datas={optionsReport} value={report} onchange={changeReport}></InputSelect>
                <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Data inicial'} type={'date'} name={'initPeriod'} value={initPeriod} onchange={changeInitPeriod}></InputForm>
                <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Data final'} type={'date'} name={'finshPeriod'} value={finishPeriod} onchange={changeFinishPeriod}></InputForm>
                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Filial'} name={'branch'} datas={listBranch} value={branchSelected} onchange={changeBranch} required={true}></InputSelect>
                <div className="relative mt-9 ">
                    <input className="mr-2" type="checkbox" checked={isCheked} onChange={handleCheckboxChange}></input>
                    <label>Buscar por Matriz</label>
                </div>
                <div className="mt-2 ml-4">
                    <button type="submit" className="w-full mt-6 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 roundedw-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 ">Buscar</button>
                </div>
            </form>
            {reports && (
                <>
                    <div className="ml-8 flex-1 h-[65%] overflow-x-auto">
                        <Table Table={'table-auto bg-white shadow-md rounded-lg w-full'} TrThead={'bg-gray-800 text-white sticky top-0 z-10 text-nowrap rounded-lg'} Th={'py-2 px-4 text-left'} TrTbody={'border-b'} Td={'py-2 px-4 text-black text-nowrap'} headers={['Código', 'Equipamento', 'Valor K&M', 'Valor Esperado', 'Valor', 'Filial', 'Entrada K&M', 'Entrada', 'Retorno K&M', 'Retorno', 'Usuário', 'Setor']} data={sortedData} attributos={['Código', 'Equipamento', 'Valor K&M', 'Valor Esperado', 'Valor', 'Filial', 'Entrada K&M', 'Entrada', 'Retorno K&M', 'Retorno', 'Usuário', 'Setor']} id={'id'} classButton={'p-2 bg-gray-900 rounded-lg text-white'} href={'#'} bt={'...'} sortColumn={sortColumn} sortDirection={sortDirection} handleSort={handleSort}></Table>
                    </div>
                    <div className="ml-8 mt-3">{`Total de Equipamentos: ${dataReport.length}`}</div>
                </>
            )}
        </div>

    )

}