'use client'

import ImportBadge from "@/components/importBadge"
import { Card, ListPage, primaryButton, secondaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

const columns = [
    { key: 'Código Filial', label: 'Código' },
    { key: 'Filial', sub: 'Razão Social', isStrong: true },
    'CNPJ',
    { key: 'Setores', isNumber: true },
    { key: 'Equipamentos', isNumber: true },
    { key: 'Última planilha', sub: 'Até', subLabel: 'até ', render: row => row['Última planilha'] && <ImportBadge isMissing={row.isMissing}>{row['Última planilha']}</ImportBadge> }
]

export default function Branch({ tableBranch }) {
    
    const data = useMemo(() => tableBranch.map(item => ({
        idBranch: item.idBranch,
        ['Código Filial']: item.uniqueIdentifier,
        ['Filial']: item.branch,
        ['CNPJ']: item.CNPJ,
        ['Razão Social']: item.corporateName
    })), [tableBranch])
    // Só para a tela. O relatório continua com os dados do cadastro
    const rows = useMemo(() => data.map((row, index) => {
        const { sectors, equipments, lastImport } = tableBranch[index]
        return { ...row, ['Setores']: sectors, ['Equipamentos']: equipments, ['Última planilha']: lastImport?.status, ['Até']: lastImport?.until, isMissing: lastImport?.isMissing }
    }), [data, tableBranch])
    const router = useRouter()
    const [permission, setPermission] = useState([])

         useEffect(() => {
             let data = localStorage.getItem('permission')
             if (!data) {
                return router.push('/login')
             }
             let number = data.split(',').map(number => number)
             setPermission(number)
             
         }, [router])


     const generation = async () => {
            sessionStorage.setItem('dataBranch', JSON.stringify(data))
            window.open(`/branch/report`, '_blank') 
     }

    return (
        <ListPage title="Filiais" actions={<><button type="button" className={secondaryButton} onClick={generation}>Gerar relatório</button>{permission.find(number => number == '7') && (<Link href={'../branch/registerBranch'} className={primaryButton}>Nova filial</Link>)}</>}>
            <Card>
                <Table columns={columns} data={rows} id={'idBranch'} href={permission.find(number => number == '8') && './branch/updateBranch'}></Table>
            </Card>
        </ListPage>
    )
}
