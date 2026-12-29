'use client'
import { Card, ListPage, primaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

const columns = [{ key: 'Tipo', isStrong: true }]

export default function TypeEquipmet({tableTypeEquipment}) {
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
        <ListPage title="Tipos de Equipamento" actions={permission.find(number => number == '49') && (<Link href={'../typeEquipment/registerTypeEquipment'} className={primaryButton}>Novo Tipo</Link>)}>
            <Card>
                <Table columns={columns} data={tableTypeEquipment} href={permission.find(number => number == '50') && './typeEquipment/updateTypeEquipment'}></Table>
            </Card>
        </ListPage>
    )
}
