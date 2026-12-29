'use client'

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

const loading = () => <div className="flex items-center justify-center h-screen w-full"><div className="animate-spin rounded-full border-4 border-t-transparent border-blue-500 w-64 h-64"></div></div>
const LargePdfTable = dynamic(() => import('../../../components/largePdfTable'), { ssr: false, loading })

// PDF do relatório que está aberto na tela de conferência
export default function RentalReportPdf() {
    const [report, setReport] = useState(null)
    const [user, setUser] = useState('')

    useEffect(() => {
        setReport(JSON.parse(sessionStorage.getItem('rentalReport')))
        setUser(localStorage.getItem('username'))
    }, [])

    if (!report) return loading()

    return <LargePdfTable data={report.data} size={'A4'} user={user} title={report.title} width={'25%'} row={5}></LargePdfTable>
}
