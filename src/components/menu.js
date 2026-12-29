'use client'

import Link from "next/link";
import { redirect, useRouter } from "next/navigation"
import { useEffect, useState } from "react";


export default function Menu({ dataBranch }) {


    const router = useRouter()
    const [showReport, setShowReport] = useState(false)
    const [permission, setPermission] = useState([])
    const [username, setUsername] = useState('')
    const [dataLogin, setDataLogin] = useState('')
    const [isClosed, setIsClosed] = useState(false)

    useEffect(() => {
        let data = localStorage.getItem('permission')
        let usernameLocal = localStorage.getItem('username')
        let dataLogin = localStorage.getItem('data')
        setUsername(usernameLocal)
        setDataLogin(dataLogin)
        setIsClosed(localStorage.getItem('menuClosed') === 'true')
        if (!data) {
            return router.push('/login')
        }
        let number = data.split(',').map(number => number)
        setPermission(number)

    }, [router])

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

    // A escolha fica guardada neste navegador
    const toggleMenu = () => {
        localStorage.setItem('menuClosed', !isClosed)
        setIsClosed(!isClosed)
    }

    const handleReport = (e) => {
        e.preventDefault()

        if (showReport == false) {
            setShowReport(true)
        } else {
            setShowReport(false)
        }

    }

    if (isClosed) {
        return (
            <div className="shrink-0 w-14 min-h-screen bg-slate-800">
                <button type="button" onClick={toggleMenu} aria-label="Mostrar menu" title="Mostrar menu" className="fixed top-4 left-2 w-10 h-10 rounded-lg text-2xl text-white hover:bg-slate-700">☰</button>
            </div>
        )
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
                <button type="button" onClick={toggleMenu} className="mt-4 ml-4 px-3 py-1.5 border border-slate-500 rounded-lg text-sm text-slate-200 hover:bg-slate-700">Recolher menu</button>
                <div className="mt-4">
                    <button onClick={handleExit}>Sair</button>
                </div>
                </div>
                <div className="text-white absolute bottom-6 left-2">Usuário: {username}</div>
                <div className="text-white absolute bottom-0 left-2">Data de Login: {dataLogin}</div>
                
            </div>
        </div>
    )
}
