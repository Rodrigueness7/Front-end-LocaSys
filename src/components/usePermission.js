'use client'

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

// Permissões de quem está logado. Começa vazia e é preenchida no navegador
export default function usePermission() {
    const router = useRouter()
    const [permission, setPermission] = useState([])

    useEffect(() => {
        const data = localStorage.getItem('permission')
        if (!data) return router.push('/login')
        setPermission(data.split(',').map(Number))
    }, [router])

    return permission
}
