'use client'

import clearSession from "@/utils/clearSession"
import { readSession } from "@/utils/session"
import { getCookie } from "cookies-next"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

// Volta para o login quando ele vence ou quando a pessoa sai em outra aba, para nenhum dado ficar na tela
export default function useSession() {
    const pathname = usePathname()

    useEffect(() => {
        if (pathname === '/login') return

        const leave = () => {
            clearSession()
            window.location.replace('/login')
        }
        const checkOtherTab = () => { if (!getCookie('token')) leave() }

        const session = readSession(getCookie('token'))
        if (!session) return leave()

        const timer = setTimeout(leave, session.exp * 1000 - Date.now())
        window.addEventListener('storage', checkOtherTab)
        // Ao voltar com o botão do navegador, a página pode vir guardada, sem passar pelo servidor
        window.addEventListener('pageshow', checkOtherTab)
        return () => {
            clearTimeout(timer)
            window.removeEventListener('storage', checkOtherTab)
            window.removeEventListener('pageshow', checkOtherTab)
        }
    }, [pathname])
}
