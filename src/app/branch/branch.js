'use client'

import { Card, ListPage, primaryButton, secondaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

const columns = [{ key: 'Código Filial', label: 'Código' }, { key: 'Filial', isStrong: true }, 'CNPJ', 'Razão Social']

export default function Branch({ tableBranch }) {
    
    const data = useMemo(() => tableBranch.map(item => ({
        idBranch: item.idBranch,
        ['Código Filial']: item.uniqueIdentifier,
        ['Filial']: item.branch,
        ['CNPJ']: item.CNPJ,
        ['Razão Social']: item.corporateName
    })), [tableBranch])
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
        <ListPage title="Filiais" actions={<><button type="button" className={secondaryButton} onClick={generation}>Gerar Relatório</button>{permission.find(number => number == '7') && (<Link href={'../branch/registerBranch'} className={primaryButton}>Nova Filial</Link>)}</>}>
            <Card>
                <Table columns={columns} data={data} id={'idBranch'} href={permission.find(number => number == '8') && './branch/updateBranch'}></Table>
            </Card>
        </ListPage>
    )
}
