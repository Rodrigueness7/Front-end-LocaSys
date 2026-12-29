'use client'

import { Card, ListPage, primaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

const columns = [
    { key: 'Perfil', isStrong: true },
    { key: 'Usuários', isNumber: true },
    { key: 'Permissões', isNumber: true, render: row => `${row['Permissões']} de ${row.total}` }
]

export default function Profile({tableProfile}) {
      const router = useRouter()
      const [permission, setPermission] = useState([])

   
    
        useEffect(() => {
            let data = localStorage.getItem('permission')
            if(!data) {
            return router.push('/login')
        }
            let number = data.split(',').map(number => number)
            setPermission(number)
        }, [router])

        

    return (
        <ListPage title="Perfis" actions={permission.find(number => number == '16') && (<Link href={'../profile/registerProfile'} className={primaryButton}>Novo perfil</Link>)}>
            <Card>
                <Table columns={columns} data={tableProfile} href={permission.find(number => number == '17') && './profile/updateProfile'}></Table>
            </Card>
        </ListPage>
    )
}
