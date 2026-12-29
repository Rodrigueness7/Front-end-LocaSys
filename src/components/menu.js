'use client'

import Icon from "@/components/icon"
import { visibleItems } from "@/components/menuItems"
import usePermission from "@/components/usePermission"
import Link from "next/link"
import { redirect, usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function Menu({ dataBranch }) {
    const router = useRouter()
    const pathname = usePathname()
    const permission = usePermission()
    const [username, setUsername] = useState('')

    useEffect(() => {
        setUsername(localStorage.getItem('username') ?? '')
    }, [])

    if (dataBranch.message) {
        redirect('/login')
    }

    const handleExit = () => {
        document.cookie = 'token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT;'
        localStorage.clear()
        router.push('/login')
    }

    return (
        <div className="shrink-0 w-[104px]">
            <nav aria-label="Menu" className="fixed z-20 top-0 left-0 w-[104px] h-screen px-1.5 py-4 flex flex-col gap-1.5 overflow-y-auto bg-slate-800 text-slate-200">
                <span className="mb-1.5 text-center text-lg font-bold text-white">Locasys</span>
                {visibleItems(permission, pathname).map(({ name, icon, href, isActive }) => (
                    <Link key={name} href={href} aria-current={isActive ? 'page' : undefined} className={`shrink-0 min-h-[68px] px-1 py-2 flex flex-col items-center justify-center gap-1.5 rounded-xl text-[13px] leading-tight text-center ${isActive ? 'bg-indigo-600 text-white' : 'hover:bg-slate-700 hover:text-white'}`}>
                        <Icon name={icon} className="w-6 h-6"></Icon>
                        {name}
                    </Link>
                ))}
                <div className="mt-auto pt-3 border-t border-slate-600 text-center text-[13px]">
                    <span className="block truncate text-white" title={username}>{username}</span>
                    <button type="button" onClick={handleExit} className="mt-1 h-10 w-full inline-flex items-center justify-center gap-2 rounded-lg hover:bg-slate-700 hover:text-white">
                        <Icon name="exit" className="w-[18px] h-[18px]"></Icon>Sair
                    </button>
                </div>
            </nav>
        </div>
    )
}
