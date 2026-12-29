'use client'

import FormModal from "@/components/formModal"
import InputForm from "@/components/InputForm"
import InputSelect from "@/components/InputSelect"
import MessageModal from "@/components/messageModal"
import Table from "@/components/table"
import fetchData from "@/utils/fetchData"
import orderData from "@/utils/orderData"
import updateData from "@/utils/updateData"
import { enabledChoice, equipmentLabel, selectedRows, transferData } from "@/utils/batchTransfer"
import { findSector, sectorsOfUser, usersInSector } from "@/utils/userSectors"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {useCallback, useEffect, useMemo, useState } from "react"
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa"

export default function Equipment({ tableEquipment, attribute, token, dataUser, dataUser_sector, dataSector, dataType, dataBranch, dataSituation }) {


   
    const types = dataType.map(item => item.typeEquipment)
    const situation = dataSituation.map(item => item.situation)



    const router = useRouter()
    const [dataEquipment, setDataEquipment] = useState(tableEquipment.filter(item => item['Situação'] !== 'Inativo' && item['Situação'] !== 'Devolvido'))
    const [codProd, setCodProd] = useState('')
    const [equipment, setEquipment] = useState('')
    const [type, setType] = useState('')
    const [branch, setBranch] = useState('')
    const [username, setUsername] = useState('')
    const [permission, setPermission] = useState([])
    const [show, setShow] = useState(false)
    const [listUser, setListUser] = useState('')
    const [listSector, setListSector] = useState('')
    const [listType, setListType] = useState('')
    const [listBranch, setListBranch] = useState('')
    const [listSituation, setListSituation] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [result, setResult] = useState('')
    const [selectedIds, setSelectedIds] = useState([])
    const [isOpen, setIsOpen] = useState(false)
    const [selectedOptions, setSelectedOptions] = useState([])
    const [sortColumnState, setSortColumnState] = useState('')
    const [sortDirectionState, setSortDirectionState] = useState('asc')
    const {sortedData, handleSort, sortColumn, sortDirection} = orderData(dataEquipment, sortColumnState, sortDirectionState, setSortColumnState, setSortDirectionState)
    const [totalize, setTotalize] = useState(dataEquipment.length)
    const [enable, setEnable] = useState(false)
    const markedItems = selectedRows(selectedIds, tableEquipment)
    const hiddenItems = markedItems.filter(item => !dataEquipment.includes(item))
   
    useEffect(() => {
        let data = localStorage.getItem('permission')
        if (!data) {
            return router.push('/login')
        }
        let number = data.split(',').map(number => number)
        setPermission(number)


    }, [router])

    const handleCheckRow = (rowId) => {
        setSelectedIds((prev) => prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId])
    }
    

    const handleCheckboxChange = (e) => {
        const { value, checked } = e.target;

        if (checked) {
            setSelectedOptions((prev) => [...prev, value]);
        } else {
            setSelectedOptions((prev) =>
                prev.filter((option) => option !== value)
            );
        }
    };


    
    const generation = async () => {
        sessionStorage.setItem('dataEquipment', JSON.stringify(dataEquipment))

        if (dataEquipment.length <= 0) {
            return alert('Não existe dados para gerar relatório')
        }
        window.open(`/equipment/report`, '_blank')
    }


    const filter = () => {
    return tableEquipment.filter((item) => {

        if (selectedOptions.length === 0) {
            if (item['Situação'] === 'Inativo' || item['Situação'] === 'Devolvido') {
                return false;
            }
        }

        return (
            (codProd ? item['Código'] == codProd : true) &&
            (equipment ? item['Equipamento'] === equipment : true) &&
            (type ? item['Tipo'] === type : true) &&
            (branch ? item['Filial'] === branch : true) &&
            (username ? item['Usuario'] === username : true) &&
            (selectedOptions.length > 0 
                ? selectedOptions.includes(item['Situação']) 
                : true)
        );
    });
};


    const getOptions = useCallback((field, ignore = '') => {
        const dataFilter = tableEquipment.filter((item) =>
            (codProd && ignore != 'Código' ? item['Código'] == codProd.toString() : true) &&
            (equipment && ignore != 'Equipamento' ? item['Equipamento'] === equipment : true) &&
            (type && ignore != 'Tipo' ? item['Tipo'] === type : true) &&
            (branch && ignore != 'Filial' ? item['Filial'] === branch : true) &&
            (username && ignore != 'Usuario' ? item['Usuario'] === username : true) &&
            (selectedOptions.length > 0 && ignore != 'Situação' ? selectedOptions.includes(item['Situação']) : true)
        );
        const options = dataFilter.map(item => item[field]);
        return [...new Set(options)];
    }, [codProd, equipment, type, branch, username, selectedOptions, tableEquipment]);


    const optionsBranch = useMemo(() => getOptions('Filial', 'Filial'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
    });

    const optionsType = useMemo(() => getOptions('Tipo', 'Tipo'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
    });

    const optionsEquipment = useMemo(() => getOptions('Equipamento', 'Equipamento'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
    });


    const optionsUsername = useMemo(() => getOptions('Usuario', 'Usuario'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
    });


    const changeCodProd = (e) => {
        const newValue = e.target.value

        if (/^[0-9]*$/.test(newValue) && newValue.length <= 10) {
            setCodProd(newValue)
        }
    }

    const changeEquipment = (e) => {
        setEquipment(e.target.value)

    }


    const changeType = (e) => {
        setType(e.target.value)

    }

    const changeBranch = (e) => {
        setBranch(e.target.value)
        
    }

    const changeUsername = (e) => {
        setUsername(e.target.value)
       
    }

    const changeListUser = (e) => {
        setListUser(e.target.value)
         
        
    }

    const changeListSector = (e) => {
        setListSector(e.target.value)
      
        
    }

    const changeListType = (e) => {
        setListType(e.target.value)
    }

    const changeListBranch = (e) => {
        setListBranch(e.target.value)
        
    }

    const changeListSituation = (e) => {
        setListSituation(e.target.value)
        if(e.target.value === 'Inativo' || e.target.value === 'Reserva'){
            setListSector('')
            setListUser('')
            setListBranch('')
        }
    }


    const searchEquipment = (e) => {
        e.preventDefault()
        const rows = filter()
        setDataEquipment(rows)
        setTotalize(rows.length)
        setIsOpen(false)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        if (result.success) {
            window.location.reload()
        }
    }

    const handleShow = (e) => {
        e.preventDefault()

        if (show == false) {
            setShow(true)
        } else {
            setShow(false)
        }

    }

    const handleEneble = (e) => {
        if(e.target.checked == false){
            setListType('')
            setListSituation('')
        }

        setEnable(prev => !prev)
    }

    let sortOptions = (a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
        return 0;
    }

      const options = useMemo(() => {

        let branchesOfUser = listSector ? dataSector.filter(item => item.sector === listSector).map(item => item['Branch'].branch).sort(sortOptions) : dataBranch.map(item => item.branch).sort(sortOptions)
        let sectorOfBranch = listBranch ?  dataSector.filter(item => item['Branch'].branch === listBranch).map(item => item.sector).sort(sortOptions) : [...new Set(dataSector.map(item => item.sector))].sort(sortOptions)
        let userOfSector = listSector ? usersInSector(dataUser, dataUser_sector, dataSector, listSector, listBranch).sort(sortOptions) : dataUser.map(item => item.username).sort(sortOptions)
        let sectorOfUser = listUser ? sectorsOfUser(dataUser, dataUser_sector, dataSector, listUser, listBranch).sort(sortOptions) : null

        return{branchesOfUser, userOfSector, sectorOfBranch, sectorOfUser}
       
    }, [listBranch, listSector, listUser, dataSector, dataUser, dataUser_sector, dataBranch]);


  
    const transfer = async (e) => {
        e.preventDefault()

        if (markedItems.length === 0) {
            return alert('Não há item para transferir');
        }

        const selectedUser = listUser ? dataUser.find(item => item.username === listUser).idUser : null
        const selectedSector = listSector ? findSector(dataSector, listSector, listBranch)?.idSector : null

        if (selectedSector === undefined) {
            setResult({ error: 'Setor não encontrado nessa filial. Selecione a filial e o setor novamente' })
            setIsModalOpen(true)
            return
        }

        const selectedBranch = listBranch ? dataBranch.find(item => item.branch === listBranch).idBranch : null
        const selectedType = listType ? dataType.find(item => item.typeEquipment === listType).idTypeEquipment : null
        const selectedSituation = listSituation ? dataSituation.find(item => item.situation === listSituation).idSituation : null

        const choice = enabledChoice({
            idBranch: selectedBranch,
            idUser: selectedUser,
            idSector: selectedSector,
            idTypeEquipment: selectedType,
            idSituation: selectedSituation
        }, changedisabled())

        const transferItem = async (id) => {
            const current = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findEquipmentId/${id}`, token)

            if (current.errorMessage || current.message) {
                return { error: current.errorMessage || current.message }
            }

            const data = transferData(current, choice)
            let itemResult
            await updateData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/transferEquipment/${id}`, data, token, (value) => { itemResult = value })
            return itemResult
        }

        // Só mostra o resultado depois que todos terminam, pois fechar a mensagem recarrega a página
        const results = await Promise.all(markedItems.map(({ id }) => transferItem(id).catch(error => ({ error: error.message }))))
        const failures = results.filter(item => item.error)

        setResult(failures.length > 0
            ? { error: `${failures.length} de ${results.length} equipamentos não foram atualizados: ${failures[0].error}` }
            : results[0])
        setIsModalOpen(true)
    }

    let changedisabled = () => {

        if(enable == false){
            return false
        }

        if(listSituation !== 'Ativo'){
            return true
        } else {           
             return false
        }
    }



    return (
        <div className='bg-gray-100 py-8 overflow-x-auto h-screen px-12 w-full'>
            <div className="flex justify-between mb-8 lg:px-8 sm:px-8 xl:w-1/2">
                {permission.find(number => number == '2') && (
                    <Link href={'../equipment/registerEquipment'}><button className='p-2 bg-indigo-500 rounded-lg text-white'>Novo Equipamento</button></Link>
                )}
                <button className='p-2 bg-indigo-500 rounded-lg text-white' onClick={generation}>Gerar Relatório</button>
                <button className='p-2 bg-indigo-500 rounded-lg text-white' onClick={handleShow}>Atualizar Equipamento</button>
                {show == true ? (<FormModal setShow={setShow}>{
                    <div>
                        <p>{markedItems.length === 0 ? 'Não há item marcado' : `Itens que serão alterados: ${markedItems.length}`}</p>
                        <p className="mt-2 max-h-24 overflow-y-auto font-semibold">{markedItems.map(equipmentLabel).join(', ')}</p>
                        {hiddenItems.length > 0 && (<p className="mt-2 text-sm text-red-600">{`Fora da busca atual, mas também serão alterados: ${hiddenItems.map(equipmentLabel).join(', ')}`}</p>)}
                        <div className="mt-5">
                            <input  type="checkbox" checked={enable} onChange={handleEneble}></input>
                            <label>Habilitar Tipo e Situação</label>
                        </div>
                        <div>
                            <form onSubmit={transfer} className="w-full mt-5 flex justify-between relative h-36">
                                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block min-w-[160px] max-w-[160px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Filial'} name={'branch'} datas={options.branchesOfUser} value={listBranch} onchange={changeListBranch} required={true} disabled={changedisabled()}></InputSelect>
                                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block min-w-[160px] max-w-[160px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Setor'} name={'sector'} datas={options.sectorOfUser == null ? options.sectorOfBranch : options.sectorOfUser} value={listSector} onchange={changeListSector} required={true} disabled={changedisabled()}></InputSelect>
                                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block min-w-[160px] max-w-[160px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Usuário'} name={'username'} datas={options.userOfSector} value={listUser} onchange={changeListUser} required={true} disabled={changedisabled()}></InputSelect>
                                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block min-w-[160px] max-w-[160px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Tipo'} name={'typeEquipment'} datas={types} value={listType} onchange={changeListType} required={false} disabled={enable == false}></InputSelect>
                                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block min-w-[160px] max-w-[160px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Situação'} name={'situation'} datas={situation} value={listSituation} onchange={changeListSituation} required={false} disabled={enable == false}></InputSelect>
                                <button className="p-2 bg-indigo-500 rounded-lg text-white absolute left-0 bottom-0 w-36 " type="submit">Alterar</button>
                            </form>
                            <MessageModal isOpen={isModalOpen} onClose={handleCloseModal} message={result.error ? result.error : result.success} icone={
                                result?.error ? (<FaTimesCircle className="text-red-500 w-24 h-24 mx-auto mb-4 rounded-full" />) : (
                                    <FaCheckCircle className="text-green-500 w-24 h-24 mx-auto mb-4 rounded-full" />
                                )
                            }></MessageModal>
                        </div>
                    </div>
                }</FormModal>) : null}
            </div>
            <form className=" ml-8 flex relative" onSubmit={searchEquipment}>
                <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-32 px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Código'} type={'text'} name={'codProd'} value={codProd} onchange={changeCodProd} maxLength={'10'}></InputForm>
                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-40 min-w-[160px] max-w-[200px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Equipamento'} name={'equipment'} datas={optionsEquipment} value={equipment} onchange={changeEquipment} required={false}></InputSelect>
                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-45 min-w-[160px] max-w-[250px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Tipo'} name={'type'} datas={optionsType} value={type} onchange={changeType} required={false}></InputSelect>
                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-40 min-w-[160px] max-w-[200px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Filial'} name={'branch'} datas={optionsBranch} value={branch} onchange={changeBranch} required={false}></InputSelect>
                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-40 min-w-[160px] max-w-[200px] px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4 mr-4'} label={'Usuário'} name={'username'} datas={optionsUsername} value={username} onchange={changeUsername} required={false}></InputSelect>
                <div>
                    <div
                        onClick={() => setIsOpen(!isOpen)}
                        className="mt-6 cursor-pointer flex items-center px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm text-black w-56 "
                    >
                        {selectedOptions.length > 0 ? selectedOptions.join(', ') : 'Selecione Situações'}
                    </div>

                    {isOpen && (
                        <div className="absolute mt-1 w-56 bg-white border border-gray-300 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
                            {dataSituation.map((situation, index) => (
                                <label key={index} className="flex items-center px-4 py-2 hover:bg-gray-100 cursor-pointer">
                                    <input type="checkbox" value={situation.situation} checked={selectedOptions.includes(situation.situation)} onChange={handleCheckboxChange} className="mr-2" />
                                    {situation.situation}
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex items-center ml-2 mt-2">
                    <button className='p-3 bg-indigo-500 rounded-lg text-white' type="submit">Buscar</button>
                </div>
            </form>
            {markedItems.length > 0 && (
                <div className="ml-8 mb-3 flex flex-wrap items-center gap-2 max-h-20 overflow-y-auto text-sm text-black">
                    <span>{`Marcados (${markedItems.length}):`}</span>
                    {markedItems.map(item => (
                        <button key={item.id} type="button" title="Desmarcar" onClick={() => handleCheckRow(item.id)} className="px-2 py-1 bg-indigo-100 border border-indigo-300 rounded-md">{`${equipmentLabel(item)} ✕`}</button>
                    ))}
                    <button type="button" onClick={() => setSelectedIds([])} className="px-2 py-1 underline">Desmarcar todos</button>
                </div>
            )}
            <div className='ml-8 flex-1 h-[67%] overflow-x-auto'>
                <Table filterCheckbox={true} checkedRows={selectedIds} onCheck={handleCheckRow} Table={'table-auto bg-white shadow-md rounded-lg w-full'} TrThead={'bg-gray-800 text-white text-nowrap rounded-lg'} Th={'py-3 px-4 text-left '} TrTbody={'border-b'} Td={'py-2 px-4 h-10 text-black text-nowrap'} headers={attribute} data={sortedData} attributos={attribute} id={'id'} classButton={'p-2 bg-gray-900 rounded-lg text-white'} href={'./equipment/updateEquipment'} bt={'...'} permission={permission.find(number => number == '3')} handleSort={handleSort} sortColumn={sortColumn} sortDirection={sortDirection}></Table>
            </div>
            <div className="ml-8 mt-3">{`Total de Equipamentos: ${totalize}`}</div>
        </div>
    )
}