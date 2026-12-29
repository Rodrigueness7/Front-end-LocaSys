'use client'
import { useState, useMemo} from "react"
import InputForm from "../../../components/InputForm"
import InputSelect from "../../../components/InputSelect"
import addData from "../../../utils/addData"
import fetchData from "../../../utils/fetchData"
import MessageModal from "@/components/messageModal"
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa"
import { useRouter } from "next/navigation"
import SortItem from "@/utils/sortItem"
import { findSector, sectorsOfUser, usersInSector } from "@/utils/userSectors"



export default function PageRegisterEquipment({ dataUser, dataUser_sector, dataBranch, dataSector, dataSupplier, dataTypeEquipment, dataSituation, token }) {

    
    const listBranch = SortItem(dataBranch, 'branch').map(item => item.branch)
    const listUser = SortItem(dataUser, 'username').map(item => item.username)
    const listSector = SortItem(dataSector, 'sector').map(item => item.sector)
    const listSupplier = SortItem(dataSupplier, 'supplier').map(item => item.supplier)
    const listTypeEquipment = SortItem(dataTypeEquipment, 'typeEquipment').map(item => item.typeEquipment)
    const listSituation = SortItem(dataSituation, 'situation').filter(item => item.idSituation === 1 || item.idSituation === 4).map(item => item.situation)
    

    const router = useRouter()
    const [codProd, setCodProd] = useState('')
    const [equipment, setEquipment] = useState('')
    const [type, setType] = useState(listTypeEquipment[0])
    const [value, setValue] = useState('')
    const [branch, setBranch] = useState('')
    const [username, setUsername] = useState('')
    const [sector, setSector] = useState('')
    const [entryDate, setEntryDate] = useState('')
    const [supplier, setSupplier] = useState(listSupplier[0])
    const [situation, setSituation] = useState(listSituation[0])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [result, setResult] = useState('')
    const [checked, setChecked] = useState(false)
   
    const changeCodProd = (e) => {
        const newValue = e.target.value
        if (/^[0-9]*$/.test(newValue) && newValue.length <= 10 && !checked) {
            setCodProd(newValue)
        }
       
    }

    const changeEquipment = (e) => {
        setEquipment(e.target.value)
    }

    const changeType = (e) => {
        setType(e.target.value)
    }

    const changeValue = (e) => {
        const newValue = e.target.value

        if (newValue === '' || newValue.length <= 13) {
            const part = newValue.split(',')
            if(part.length > 2) return ;
        }

        setValue(newValue)
    }

    const pointLockValue  = (e) => {
        const regex = /[a-zA-Z]/
        const allowedKeys = ['Backspace', 'Delete', 'ArrowRigth', 'arrowLeft','Tab', 'Home', 'End']

        if(allowedKeys.includes(e.key)) {
            return;
        }

         if(e.key === "." || regex.test(e.key) ) {
            e.preventDefault();
        }
        
    }

    const changeBranch = (e) => {
        setBranch(e.target.value)
    }

    const changeUsername = (e) => {
        setUsername(e.target.value)
    }

    const changeSector = (e) => {
        setSector(e.target.value)

    }

    const changeSupplier = (e) => {
        setSupplier(e.target.value)
    }

    const changeEntryDate = (e) => {
        setEntryDate(e.target.value)
    }

    const handleEquipmentWithoutCode = (e) => {
        const { checked } = e.target  
        setChecked(checked)

        if(checked) {
            setCodProd('')
        }
    }  

    const changeSituation = (e) => {
        setSituation(e.target.value)

        if(e.target.value === "Reserva") {
            setUsername('')
            setSector('')
        }
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        if (result.success) {
            router.push('./')
        }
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

        let branchesInSector = sector ? dataSector.filter(item => item.sector === sector).map(item => item['Branch'].branch).sort(sortOptions) : dataBranch.map(item => item.branch).sort(sortOptions)
        let sectorInBranch = branch ?  dataSector.filter(item => item['Branch'].branch === branch).map(item => item.sector).sort(sortOptions) : dataSector.map(item => item.sector).sort(sortOptions)
        let userInSector = sector ? usersInSector(dataUser, dataUser_sector, dataSector, sector, branch).sort(sortOptions) : dataUser.map(item => item.username).sort(sortOptions)
        let sectorInUser = username ? sectorsOfUser(dataUser, dataUser_sector, dataSector, username, branch).sort(sortOptions) : null

        return{branchesInSector, userInSector, sectorInBranch, sectorInUser}
       
    }, [dataSector, dataUser, dataUser_sector, dataBranch, branch, sector, username]);



    const addEquipment = async (e) => {
        e.preventDefault()
        const idUser = username === '' ? null : dataUser.find(item => item.username === username).idUser
        const idSector = sector === '' ? null : findSector(dataSector, sector, branch)?.idSector

        if (idSector === undefined) {
            setResult({ error: 'Setor não encontrado nessa filial. Selecione a filial e o setor novamente' })
            setIsModalOpen(true)
            return
        }

        const idBranch = dataBranch.find(item => item.branch === branch).idBranch
        const idSupplier = dataSupplier.find(item => item.supplier === supplier).idSupplier
        const idTypeEquipment = dataTypeEquipment.find(item => item.typeEquipment === type).idTypeEquipment
        const idSituation = dataSituation.find(item => item.situation === situation).idSituation

        const data = {
            idEquipment: 0,
            codProd: checked ? null : codProd,
            equipment: equipment,
            idTypeEquipment: idTypeEquipment,
            value: parseFloat(value.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(/,/g, '.')),
            idBranch: idBranch,
            idUser: idUser,
            idSector: idSector,
            idSupplier: idSupplier,
            entryDate: entryDate,
            idSituation: idSituation,
        }


        await addData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/addEquipment`, data, token, setResult)
        setIsModalOpen(true)
       

        setTimeout(async () => {
            let fetchEquipment = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllEquipment`, token)
            let fetchEquipmentHistory = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllEquipmentHistory`, token)
            let fetchIdEquipment = fetchEquipment.find(item => item.codProd == codProd)
           
            if(fetchIdEquipment){
                let existEquipmentHistory = fetchEquipmentHistory.find(item => item['Equipment'].idEquipment === fetchIdEquipment.idEquipment)

                if(existEquipmentHistory == undefined) {
                let dataEquipmentHistory = {
                idEquipmentHistory: 0,
                idEquipment: fetchIdEquipment.idEquipment,
                reason: null,
                idUser: idUser,
                idSector: idSector,
                idBranch: idBranch,
                value: parseFloat(value.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(/,/g, '.')),
                entryDate: entryDate,
                returnDate: null,
            }
             await addData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/addEquipmentHistory`, dataEquipmentHistory, token, setResult) 
            }}
        }, 2000)

    }


    return (
        <section className="bg-gray-100 py-3 w-full">
            <div className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-lg">
                <h1 className="text-2xl font-semibold text-center text-gray-800 mb-6">Adicionar Equipamento</h1>
                <form className="grid grid-cols-1 gap-x-8 gap-y-4" onSubmit={addEquipment}>
                    <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-0'} label={'Código'} type={'text'} name={'codProd'} value={codProd} onchange={changeCodProd} maxLength={'10'}></InputForm>
                    <div className="flex items-center mb-4">
                        <input type="checkbox" name="Equipamento sem Código" checked={checked} onChange={handleEquipmentWithoutCode}></input>
                        <label className="ml-2 text-sm text-gray-700">Equipamento sem código</label>
                    </div>
                    <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Equipamento'} type={'text'} name={'equipment'} value={equipment} onchange={changeEquipment}></InputForm>
                    <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Tipo'} name={'type'} datas={listTypeEquipment} value={type} onchange={changeType}></InputSelect>
                    <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Situação'} name={'situation'} datas={listSituation} value={situation} onchange={changeSituation}></InputSelect>
                    <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Valor'} type={'decimal'} name={'value'} value={value} onchange={changeValue} maxLength={'10'} onKeyDown={pointLockValue}></InputForm>
                    <InputForm classNameLabe={'block text-sm font-medium text-gray-700'} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Data entrada'} type={'date'} name={'entryDate'} value={entryDate} onchange={changeEntryDate}></InputForm>
                    <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Filial'} name={'branch'} datas={listBranch} value={branch} onchange={changeBranch}></InputSelect>
                    {situation === "Ativo" ? (
                        <>
                        <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Setor'} name={'sector'} datas={ branch == null ? options.sectorInUser : options.sectorInBranch} value={sector} onchange={changeSector}></InputSelect>
                        <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Usuário'} name={'username'} datas={options.userInSector} value={username} onchange={changeUsername}></InputSelect>
                        </>     
                    ) : null}
                    <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Fonercedor'} name={'supplier'} datas={listSupplier} value={supplier} onchange={changeSupplier}></InputSelect>
                     <div className="mb-6">
                        <button type="submit" className="w-full mt-6 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 roundedw-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 ">Adicionar</button>
                    </div>
                </form>
                <MessageModal isOpen={isModalOpen} onClose={handleCloseModal} message={result.error ? result.error : result.success} icone={
                    result?.error ? (<FaTimesCircle className="text-red-500 w-24 h-24 mx-auto mb-4 rounded-full" />) : (
                        <FaCheckCircle className="text-green-500 w-24 h-24 mx-auto mb-4 rounded-full" />
                    )
                }></MessageModal>
            </div>
        </section>
    )
}


