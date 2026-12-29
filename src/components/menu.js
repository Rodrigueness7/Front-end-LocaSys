'use client'

import FormModal from "@/components/formModal";
import InputForm from "@/components/InputForm";
import InputSelect from "@/components/InputSelect";
import MessageModal from "@/components/messageModal";
import addData from "@/utils/addData";
import SortItem from "@/utils/sortItem";
import { getCookie } from "cookies-next";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation"
import { useEffect, useState } from "react";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";


export default function Menu({ token, dataBranch, dataEquipmentRental, onRentalChange }) {


    const listBranch = Array.isArray(dataBranch) ? SortItem(dataBranch, 'branch').map(item => item.branch) : [];
    const router = useRouter()
    const [show, setShow] = useState(false)
    const [file, setFile] = useState(null)
    const [fileInputKey, setFileInputKey] = useState(0)
    const [result, setResult] = useState('')
    const [cellInit, setCellInit] = useState('')
    const [cellFinish, setCellFinish] = useState('')
    const [initPeriod, setInitPeriod] = useState('')
    const [finishPeriod, setFinishPeriod] = useState('')
    const [branch, setBranch] = useState(listBranch[0] || '')
    const [showImport, setShowImport] = useState(false)
    const [showDelete, setShowDelete] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [showReport, setShowReport] = useState(false)
    const [permission, setPermission] = useState([])
    const [username, setUsername] = useState('')
    const [dataLogin, setDataLogin] = useState('')
    const period = dataEquipmentRental.filter(item => {
        const idMax = Math.max(...dataEquipmentRental.filter(itens => itens['Branch'].branch === item['Branch'].branch).map(i => i.idEquipmentRental))
        if (item.idEquipmentRental === idMax) {
            return item
        }
    })

    useEffect(() => {
        let data = localStorage.getItem('permission')
        let usernameLocal = localStorage.getItem('username')
        let dataLogin = localStorage.getItem('data')
        setUsername(usernameLocal)
        setDataLogin(dataLogin)
        if (!data) {
            return router.push('/login')
        }
        let number = data.split(',').map(number => number)
        setPermission(number)

    }, [router])

    const changeCellInit = (e) => {
        setCellInit(e.target.value)
    }

    const changeCellFinish = (e) => {
        setCellFinish(e.target.value)
    }

    const changeInitPeriod = (e) => {
        setInitPeriod(e.target.value)
    }

    const changeFinishPeriod = (e) => {
        setFinishPeriod(e.target.value)
    }

    const changeBranch = (e) => {
        setBranch(e.target.value)
    }

    if (dataBranch.message) {
        redirect('/login')
    }


    const handleExit = () => {
        const clearCookie = (name) => {
            document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT;`;
        };

        clearCookie('token');
        localStorage.clear()
        router.push('/login')
    }

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        setFile(file);

    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        if (result.success) {
            router.push('/')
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

    const handleReport = (e) => {
        e.preventDefault()

        if (showReport == false) {
            setShowReport(true)
        } else {
            setShowReport(false)
        }

    }

    // Envia o arquivo e devolve o erro, se houver
    const uploadFile = async () => {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/uploadFile`, {
                method: 'POST',
                headers: {
                    'Authorization': token
                },
                body: formData
            })
            const body = await response.json()
            return response.ok ? null : body.errorMessage ?? body.message ?? 'Não foi possível enviar o arquivo'
        } catch {
            return 'Não foi possível enviar o arquivo. Se ele foi alterado depois de escolhido, selecione-o de novo'
        }
    }

    // Um novo key recria o campo de arquivo vazio, para a próxima importação não reaproveitar o anterior
    const clearFile = () => {
        setFile(null)
        setFileInputKey(prev => prev + 1)
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        const uploadError = await uploadFile()
        clearFile()

        if (uploadError) {
            setResult({ error: uploadError })
            setIsModalOpen(true)
            return
        }

        const idBranch = dataBranch.find(item => item.branch === branch).idBranch

        const data = {
            cell1: cellInit,
            cell2: cellFinish,
            initPeriod: initPeriod,
            finishPeriod: finishPeriod,
            idBranch: idBranch
        }

        await addData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/addEquipmentRental`, data, token, setResult)
        onRentalChange()
        setCellInit('')
        setCellFinish('')
        setInitPeriod('')
        setFinishPeriod('')
        setIsModalOpen(true)

    }

    const handleDelete = async (e) => {
        e.preventDefault()
        const idBranch = dataBranch.find(item => item.branch === branch).idBranch

        const data = {
            initPeriod: initPeriod,
            finishPeriod: finishPeriod,
            idBranch: idBranch
        }

        await fetch(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/deleteAllEquipmentRental`, {
            method: 'DELETE',
            headers: {
                'content-type': 'application/json',
                'Authorization': token
            },
            body: JSON.stringify(data)
        }).then(
            result => result.json()
        ).then(
            res => {
                if (res.successMessage) {
                    setResult({ success: res.successMessage })
                    onRentalChange()
                } else {
                    setResult({ error: res.errorMessage })
                }
            }
        )
        setInitPeriod('')
        setFinishPeriod('')
        setIsModalOpen(true)
    }



    return (
        <div className="flex bg-slate-800 min-h-screen ml-64">
            <div className={`text-white w-64 p-8 space-y-4 md:block fixed top-0 left-0 h-full overflow-y-auto bg-slate-800`}>
                <div>
                    <h1 className="text-3xl font-extrabold tracking-wide text-white">Locasys</h1>
                {permission.find(number => number == '10') && (
                    <div >
                        <Link href={'/users'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Usuário</Link>
                    </div>
                )}
                {permission.find(number => number == '1') && (
                    <div >
                        <Link href={'/equipment'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Equipamento</Link>
                    </div>
                )}
                {permission.find(number => number == '6') && (
                    <div >
                        <Link href={'/branch'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Filial</Link>
                    </div>
                )}
                {permission.find(number => number == '19') && (
                    <div >
                        <Link href={'/sector'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Setor</Link>
                    </div>
                )}
                {permission.find(number => number == '44') && (
                    <div >
                        <Link href={'/supplier'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Fornecedor</Link>
                    </div>
                )}
                {permission.find(number => number == '48') && (
                    <div >
                        <Link href={'/typeEquipment'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Tipo de Equipmento</Link>
                    </div>
                )}
                {permission.find(number => number == '15') && (
                    <div >
                        <Link href={'/profile'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Perfil</Link>
                    </div>
                )}
                {permission.find(item => item == '35') && (
                    <div >
                        <Link href={'/logs'} className="flex items-center gap-3 px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">Log</Link>
                    </div>
                )}
                {permission.find(number => number == 31) && (
          <div>

            <button
              onClick={handleShow}
              className="w-full flex items-center justify-between px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300"
            >
              <span>Arquivo</span>
              <span className={` transition-transform duration-300  ${show ? 'rotate-180' : ''}`} >
                ▼
              </span>
            </button>

            {show && (
              <div className="ml-2">

                <button
                  onClick={() => setShowImport(true)}
                  className="block w-full text-left px-4 py-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition ">
                  Importar
                </button>

                <button
                  onClick={() => setShowDelete(true)}
                  className=" block w-full text-left px-4 py-2 rounded-lg text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition">
                  Excluir
                </button>

              </div>
            )}

          </div>
        )}
                 {permission.find(number => number == 31) && (
          <div>

            <button
              onClick={handleReport}
              className="w-full flex items-center justify-between px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-300">
              Relatórios
              <span
                className={`transition-transform duration-300 ${showReport ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {showReport && (
              <div className="ml-4 mt-2">
                <Link href={'/reportComparative'} className="block px-4 py-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition">
                  Comparativo Equipamentos
                </Link>
              </div>
            )}
          </div>
        )}
                <div className="mt-4">
                    <button onClick={handleExit}>Sair</button>
                </div>
                </div>
                <div className="text-white absolute bottom-6 left-2">Usuário: {username}</div>
                <div className="text-white absolute bottom-0 left-2">Data de Login: {dataLogin}</div>
                
            </div>
            {showImport && (
                <FormModal setShow={setShowImport}>
                    <div>
                        <h2 className="text-lg text-black font-bold mb-4">Importar</h2>
                        <p className="text-black">Selecione o arquivo para importar.</p>
                        <form encType="multipart/form-data" onSubmit={handleSubmit}>
                            <input key={fileInputKey} type="file" accept=".xlsx" required onChange={handleFileUpload} className="text-black" />
                            <div className="mt-5 flex justify-items">
                                <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Celula Inicial"} name={"cell1"} type={'text'} value={cellInit} onchange={changeCellInit} required={true} placeholder={"D16"}></InputForm>
                                <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Celula Final"} name={"cell2"} type={'text'} value={cellFinish} onchange={changeCellFinish} required={true} placeholder={"AS243"}></InputForm>
                                <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Período Inicial"} name={"initPeriod"} type={'date'} value={initPeriod} onchange={changeInitPeriod} required={true}></InputForm>
                                <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Período Final"} name={"finishPeriod"} type={'date'} value={finishPeriod} onchange={changeFinishPeriod} required={true}></InputForm>
                                <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Filial'} name={'branch'} datas={listBranch} value={branch} onchange={changeBranch}></InputSelect>
                            </div>
                            <button type="submit" className=" w-full mt-4 bg-blue-500 text-white px-4 py-2 rounded">Enviar</button>
                            {period.length > 0 && (
                                <div className="mt-5 bg-indigo-400 text-white w-3/5 p-5 rounded-lg">
                                {period.map(i => (
                                    <div key={i.idEquipmentRental} >{`Última importação Filial ${i['Branch'].branch}: ${new Date(i.initPeriod).toLocaleDateString('pt-br', { timeZone: 'UTC' })} à ${new Date(i.finishPeriod).toLocaleDateString('pt-br', { timeZone: 'UTC' })} `}</div>
                                ))}
                            </div>
                            )}
                        </form>
                        <MessageModal isOpen={isModalOpen} onClose={handleCloseModal} message={result.error ? result.error : result.success} icone={
                            result?.error ? (<FaTimesCircle className="text-red-500 w-24 h-24 mx-auto mb-4 rounded-full" />) : (
                                <FaCheckCircle className="text-green-500 w-24 h-24 mx-auto mb-4 rounded-full" />
                            )
                        }></MessageModal>
                    </div>
                </FormModal>
            )}
            {showDelete && (
                <FormModal setShow={setShowDelete}>
                    <div>
                        <h1 className="text-black">Deletar</h1>
                        <div className="mt-5 flex justify-items">
                            <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Período Inicial"} name={"initPeriod"} type={'date'} value={initPeriod} onchange={changeInitPeriod}></InputForm>
                            <InputForm classNameLabe={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={"Período Final"} name={"finishPeriod"} type={'date'} value={finishPeriod} onchange={changeFinishPeriod}></InputForm>
                            <InputSelect classNameLabel={"block text-sm font-medium text-gray-700"} classNameInput={"mt-2 block w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"} div={'mb-4'} label={'Filial'} name={'branch'} datas={listBranch} value={branch} onchange={changeBranch}></InputSelect>
                        </div>
                        <button onClick={handleDelete} className=" w-full mt-4 bg-blue-500 text-white px-4 py-2 rounded">Deletar</button>
                        <MessageModal isOpen={isModalOpen} onClose={handleCloseModal} message={result.error ? result.error : result.success} icone={
                            result?.error ? (<FaTimesCircle className="text-red-500 w-24 h-24 mx-auto mb-4 rounded-full" />) : (
                                <FaCheckCircle className="text-green-500 w-24 h-24 mx-auto mb-4 rounded-full" />
                            )
                        }></MessageModal>
                    </div>
                </FormModal>
            )}
            
        </div>
    )
}







