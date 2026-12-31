'use client'

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

const loading = () => <div className="flex items-center justify-center h-screen w-full"><div className="animate-spin rounded-full border-4 border-t-transparent border-blue-500 w-64 h-64"></div></div>
const TablePdf = dynamic(() => import('../../../components/tablePdf'), { ssr: false, loading })

// PDF das telas do Financeiro
export default function FinancialPdf() {
    const [report, setReport] = useState(undefined)
    const [user, setUser] = useState('')

    useEffect(() => {
        setReport(JSON.parse(sessionStorage.getItem('financialReport')))
        setUser(localStorage.getItem('username') ?? '')
    }, [])

    if (report === undefined) return loading()
    if (report === null) return <p className="p-10 text-slate-600">Abra o relatório pelo botão da tela do Financeiro.</p>

    return <TablePdf {...report} user={user}></TablePdf>
}
