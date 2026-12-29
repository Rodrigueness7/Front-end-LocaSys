'use client'

import Icon from "@/components/icon"
import FormModal from "@/components/formModal"
import InputSelect from "@/components/InputSelect"
import MessageModal from "@/components/messageModal"
import FilterBar from "@/components/filterBar"
import { ActionButton, Card, ListPage, NewLink } from "@/components/listPage"
import situationColors from "@/components/situationColors"
import Table from "@/components/table"
import useFilters from "@/components/useFilters"
import usePermission from "@/components/usePermission"
import fetchData from "@/utils/fetchData"
import updateData from "@/utils/updateData"
import { enabledChoice, equipmentLabel, selectedRows, transferData } from "@/utils/batchTransfer"
import { findSector, sectorsOfUser, usersInSector } from "@/utils/userSectors"
import { useMemo, useState } from "react"
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa"

const columns = [
    { key: 'Código', isStrong: true, empty: 'Sem código' },
    { key: 'Equipamento', sub: 'Tipo' },
    { key: 'Usuario', label: 'Usuário', sub: 'Setor', empty: 'Sem usuário' },
    'Filial',
    'Fornecedor',
    { key: 'Data Entrada', label: 'Entrada', sub: 'Data Retorno', subLabel: 'Retorno: ' },
    { key: 'Situação', badge: situationColors },
    { key: 'Valor', isMoney: true }
]

const searchFields = ['Código', 'Equipamento', 'Usuario']
// Só aparecem quando são escolhidos no filtro de situação
const hiddenSituations = ['Inativo', 'Devolvido']

export default function Equipment({ tableEquipment, token, dataUser, dataUser_sector, dataSector, dataType, dataBranch, dataSituation, initialFilter }) {


   
    const types = dataType.map(item => item.typeEquipment)
    const situation = dataSituation.map(item => item.situation)

    const permission = usePermission()
    const [isWithoutCode, setIsWithoutCode] = useState(initialFilter.withoutCode)
    const filters = useFilters(tableEquipment, {
        searchFields,
        menuFields: [{ field: 'Tipo' }, { field: 'Filial' }, { field: 'Usuario', name: 'Usuário' }, { field: 'Situação', options: situation }],
        initial: { Filial: initialFilter.branch ? [initialFilter.branch] : [], ['Situação']: initialFilter.situation ? [initialFilter.situation] : [] }
    })
    const hasSituation = filters.selected['Situação']?.length > 0

    const found = useMemo(() => filters.rows.filter(item => !isWithoutCode || !item['Código']), [filters.rows, isWithoutCode])
    const dataEquipment = useMemo(() => hasSituation ? found : found.filter(item => !hiddenSituations.includes(item['Situação'])), [found, hasSituation])
    const hiddenCount = found.length - dataEquipment.length

    // Mostra também os inativos e devolvidos que a busca encontrou
    const showHidden = () => filters.setSelected(prev => ({ ...prev, ['Situação']: situation }))

    const [show, setShow] = useState(false)
    const [listUser, setListUser] = useState('')
    const [listSector, setListSector] = useState('')
    const [listType, setListType] = useState('')
    const [listBranch, setListBranch] = useState('')
    const [listSituation, setListSituation] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [result, setResult] = useState('')
    const [selectedIds, setSelectedIds] = useState([])
    const [enable, setEnable] = useState(false)
    const markedItems = selectedRows(selectedIds, tableEquipment)
    const hiddenItems = markedItems.filter(item => !dataEquipment.includes(item))
   
    const handleCheckRow = (rowId) => {
        setSelectedIds((prev) => prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId])
    }
    

    const handleCheckAll = (ids, checked) => {
        setSelectedIds((prev) => checked ? [...new Set([...prev, ...ids])] : prev.filter((id) => !ids.includes(id)))
    }

    const generation = async () => {
        sessionStorage.setItem('dataEquipment', JSON.stringify(dataEquipment))

        if (dataEquipment.length <= 0) {
            return alert('Não existe dados para gerar relatório')
        }
        window.open(`/equipment/report`, '_blank')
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


    const handleCloseModal = () => {
        setIsModalOpen(false)
        if (result.success) {
            window.location.reload()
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
        <ListPage title="Equipamentos" actions={<><ActionButton icon="report" onClick={generation}>Relatório</ActionButton>{permission.includes(2) && (<NewLink href="/equipment/registerEquipment">Novo equipamento</NewLink>)}</>}>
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
            <Card>
                <FilterBar filters={filters} placeholder="Buscar por código, equipamento ou usuário" total={dataEquipment.length} extraChips={isWithoutCode ? [{ label: 'Sem código', onRemove: () => setIsWithoutCode(false) }] : []} onClear={() => setIsWithoutCode(false)}></FilterBar>
                {hiddenCount > 0 && filters.text.trim() !== '' && (
                    <p className="shrink-0 px-4 py-2 bg-amber-50 border-b border-tint-border text-[15px] text-amber-900">{`A busca também encontrou ${hiddenCount} entre inativos e devolvidos.`} <button type="button" onClick={showHidden} className="font-semibold underline">Mostrar</button></p>
                )}
                {markedItems.length > 0 && (
                    <div className="shrink-0 flex items-center gap-3 px-4 py-2.5 bg-indigo-50 border-b border-tint-border text-[15px]">
                        <strong className="shrink-0">{`${markedItems.length} ${markedItems.length === 1 ? 'marcado' : 'marcados'}`}</strong>
                        <div className="flex-1 min-w-0 max-h-20 overflow-y-auto flex flex-wrap gap-2 text-sm">
                            {markedItems.map(item => (
                                <button key={item.id} type="button" title="Desmarcar" onClick={() => handleCheckRow(item.id)} className="h-8 px-2.5 inline-flex items-center gap-1.5 bg-white border border-indigo-200 rounded-full hover:border-indigo-500">{equipmentLabel(item)}<Icon name="close" className="w-3 h-3"></Icon></button>
                            ))}
                        </div>
                        <ActionButton icon="swap" primary={true} className="shrink-0" onClick={() => setShow(true)}>Alterar marcados</ActionButton>
                        <ActionButton icon="close" className="shrink-0" onClick={() => setSelectedIds([])}>Desmarcar</ActionButton>
                    </div>
                )}
                <Table columns={columns} data={dataEquipment} checkedRows={selectedIds} onCheck={handleCheckRow} onCheckAll={handleCheckAll} href={permission.includes(3) && './equipment/updateEquipment'}></Table>
            </Card>
        </ListPage>
    )
}
