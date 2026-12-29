'use client'

import { useEffect, useState } from "react"
import InputForm from "../../../../components/InputForm"
import InputSelect from "../../../../components/InputSelect"
import updateData from "../../../../utils/updateData"
import inactivateData from "../../../../utils/inactivateData"
import { useRouter } from "next/navigation"
import MessageModal from "@/components/messageModal"
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa"
import SortItem from "@/utils/sortItem"
import addData from "@/utils/addData"
import deleteData from "@/utils/deleteData"
import { sectorLabel } from "@/utils/userSectors"


export default function UpdateUser({ dataUserId, dataSector, dataProfile, idUser, token, user_sector }) {

   const userLinks = user_sector.filter(item => item.idUser == idUser)
   const listSector = [...new Set(userLinks.map(item => item.idSector))]
   const labelOf = (id) => sectorLabel(dataSector, id, userLinks.find(item => item.idSector === id)?.['Sector'].sector)
   const listProfile = SortItem(dataProfile, 'profile').map(item => item.profile);

    const [firstName, setFirstName] = useState(dataUserId.firstName)
    const [lastName, setLastName] = useState(dataUserId.lastName)
    const [cpf, setCpf] = useState((dataUserId.cpf == null) ? "" : dataUserId.cpf)
    const [username, setUsername] = useState(dataUserId.username)
    const [password, setPassword] = useState("")
    const [confirmationPassword, setConfirmationPassword] = useState("")
    const [email, setEmail] = useState((dataUserId.email == null) ? "" : dataUserId.email)
    const [confirmationEmail, setConfirmationEmail] = useState((dataUserId.email == null) ? "" : dataUserId.email)
    const [profile, setProfile] = useState(dataUserId['Profile'].profile)
    const [result, setResult] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const router = useRouter()
    const [isOpen, setIsOpen] = useState(false)
    const [permission, setPermission] = useState([])
    const [selectedOptions, setSelectedOptions] = useState(listSector)
     
    
    
    const handleCheckboxChange = (e) => {
        const { value, checked } = e.target;

        if (checked) {
            setSelectedOptions((prev) => [...prev, Number(value)]);
        } else {
            setSelectedOptions((prev) =>
                prev.filter((option) => option !== Number(value))
            );
        }
    };


   
    useEffect(() => {
        let data = localStorage.getItem('permission')
        if(!data) {
            return router.push('/login')
        }
        let number = data.split(',').map(number => number)
        setPermission(number)

    }, [router])


  

    const changeFirstName = (e) => {
        let newFirstName = e.target.value
        if (newFirstName === '' || newFirstName.length <= 20) {
            setFirstName(newFirstName)
        }
    }

    const changeLastName = (e) => {
        let newLastName = e.target.value
        if (newLastName === '' || newLastName.length <= 20) {
            setLastName(newLastName)
        }
    }

    const changeCpf = (e) => {
        let newCpf = e.target.value
        if (newCpf === '' || newCpf.length <= 11) {
            setCpf(newCpf)
        }
    }

    const allowOnlyNumbers  = (e) => {
        const regex = /[a-zA-Z]/
        const allowedKeys = ['Backspace', 'Delete', 'ArrowRigth', 'arrowLeft','Tab', 'Home', 'End']

        if(allowedKeys.includes(e.key)) {
            return;
        }

         if(!/^\d$/.test(e.key)) {
            e.preventDefault();
        } 
    }


    const changeUsername = (e) => {
        let newUsername = e.target.value
        if (newUsername === '' || newUsername.length <= 20) {
            setUsername(newUsername)
        }
    }

    const changePassword = (e) => {
        let newPassword = e.target.value
        if (newPassword === '' || newPassword.length <= 22) {
            setPassword(e.target.value)
        }
    }

    const changeConfirmationPassword = (e) => {
        let newConfirmationPassword = e.target.value
        if (newConfirmationPassword === '' || newConfirmationPassword.length <= 22) {
            setConfirmationPassword(newConfirmationPassword)
        }
    }

    const changeEmail = (e) => {
        let newEmail = e.target.value
        if (newEmail === '' || newEmail.length <= 50) {
            setEmail(e.target.value)
        }
    }

    const changeConfirmationEmail = (e) => {
        let newConfirmationEmail = e.target.value
        if (newConfirmationEmail === '' || newConfirmationEmail.length <= 50) {
            setConfirmationEmail(e.target.value)
        }
    }

    const changeProfile = (e) => {
        setProfile(e.target.value)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        if (result.success) {
            router.push('../')
        }
    }

    const updateUser = async () => {
        if (selectedOptions.length === 0) {
            setResult({ error: 'Selecione pelo menos um setor' })
            setIsModalOpen(true)
            return
        }

        const idProfile = dataProfile.find(item => item.profile === profile).idProfile
       
        let data = {
            firstName: firstName,
            lastName: lastName,
            cpf: cpf,
            username: username,
            password: password == '' ? null : password,
            confirmationPassword: confirmationPassword == '' ? null : confirmationPassword,
            email: email,
            confirmationEmail: confirmationEmail,
            idProfile: idProfile
        }

        let userResult
        await updateData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/updateUser/${idUser}`, data, token, (value) => { userResult = value })

        if (userResult.error) {
            setResult(userResult)
            setIsModalOpen(true)
            return
        }

        const sectorsToAdd = selectedOptions.filter(item => !listSector.includes(item))
        const linksToRemove = userLinks.filter(item => !selectedOptions.includes(item.idSector))
        let sectorError
        const saveError = (value) => { sectorError = sectorError ?? value.error }

        // Primeiro inclui, depois remove: se a inclusão falhar, o usuário não fica sem setor
        for (const idSector of sectorsToAdd) {
            const link = {
                idUser: Number(idUser),
                idSector: idSector
            }
            await addData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/addUser_sector`, link, token, saveError)
        }

        if (!sectorError) {
            for (const link of linksToRemove) {
                await deleteData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/deleteUser_sector/${link.idUserSector}`, token, saveError)
            }
        }

        setResult(sectorError ? { error: `Usuário atualizado, mas houve erro nos setores: ${sectorError}` } : userResult)
        setIsModalOpen(true)
    }

    const deleteUser = async () => {
        let data = {
            deletionDate: new Date().toLocaleDateString('pt-BR')
        }

        await inactivateData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/inactivateUser/${idUser}`, data, token, setResult)
        setIsModalOpen(true)

    }


    return (
        <section className="bg-gray-100 py-3 min-h-screen w-full">
            <div className="flex items-start mb-8 lg:px-2 sm:px-0">
                <button onClick={deleteUser} className="p-2 bg-indigo-500 rounded-lg text-white">Deletar</button>
            </div>
            <div className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-lg" >
                <h1 className="text-2xl font-semibold text-center text-gray-800 mb-6">{`Editar usuário ${dataUserId.username}`}</h1>
                <form className="grid grid-cols-1 gap-x-8 gap-y-4">
                    <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Nome"} name={"firstName"} type={'text'} value={firstName} onchange={changeFirstName}></InputForm>
                    <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Sobrenome"} name={"lastName"} type={'text'} value={lastName} onchange={changeLastName}></InputForm>
                    <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"CPF"} name={"CPF"} type={'text'} value={cpf} onchange={changeCpf} onKeyDown={allowOnlyNumbers}></InputForm>
                    <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Usuário"} name={"username"} type={'text'} value={username} onchange={changeUsername}></InputForm>
                    <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Email"} name={"email"} type={'email'} value={email} onchange={changeEmail}></InputForm>
                    <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Confirmação do Email"} name={"email"} type={'email'} value={confirmationEmail} onchange={changeConfirmationEmail}></InputForm>
                    {permission.find(number => number == 14) && (
                        <>
                            <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Senha"} name={"password"} type={'password'} value={password} onchange={changePassword}></InputForm>
                            <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Confirmação da Senha"} name={"password"} type={'password'} value={confirmationPassword} onchange={changeConfirmationPassword}></InputForm>
                        </>
                    )}
                    <div className="mb-4 relative">
                        <span className="block text-sm font-medium text-gray-700">Setor</span>
                        <div
                            onClick={() => setIsOpen(!isOpen)}
                            className="mt-2 cursor-pointer flex items-center px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm text-black w-full "
                        >
                            <span className="w-full">
                                {selectedOptions.length > 0 ? selectedOptions.map(labelOf).join(', ') : 'Selecione Setores'}
                            </span>
                            <span className={`transition-transform ${isOpen ? "rotate-180" : ""}`}>
                                ▼
                            </span>
                        </div>
                        {isOpen && (
                            <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
                                {dataSector.map((item, index) => (
                                    <label key={index} className="flex items-center px-4 py-2 hover:bg-gray-100 cursor-pointer">
                                        <input type="checkbox" value={item.idSector} checked={selectedOptions.includes(item.idSector)} onChange={handleCheckboxChange} className="mr-2" />
                                        {sectorLabel(dataSector, item.idSector)}
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                    <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Perfil'} name={'profile'} datas={listProfile} value={profile} onchange={changeProfile}></InputSelect>
                </form>
                <div className="mb-6">
                    <button onClick={updateUser} className="w-full mt-6 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 roundedw-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 ">Atualizar</button>
                </div>
                <MessageModal isOpen={isModalOpen} onClose={handleCloseModal} message={result.error ? result.error : result.success} icone={
                    result?.error ? (<FaTimesCircle className="text-red-500 w-24 h-24 mx-auto mb-4 rounded-full" />) : (
                        <FaCheckCircle className="text-green-500 w-24 h-24 mx-auto mb-4 rounded-full" />
                    )
                }></MessageModal>
            </div>
        </section>
    )

}