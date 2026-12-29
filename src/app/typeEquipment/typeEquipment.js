'use client'
import { Card, ListPage, primaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

const columns = [
    { key: 'Tipo', isStrong: true },
    ...['Em uso', 'Na reserva', 'Pendentes', 'Inativos', 'Total'].map(key => ({ key, isNumber: true })),
    { key: 'Aluguel por mês', isMoney: true }
]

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
        <ListPage title="Tipos de equipamento" actions={permission.find(number => number == '49') && (<Link href={'../typeEquipment/registerTypeEquipment'} className={primaryButton}>Novo tipo</Link>)}>
            <Card>
                <Table columns={columns} data={tableTypeEquipment} href={permission.find(number => number == '50') && './typeEquipment/updateTypeEquipment'}></Table>
            </Card>
        </ListPage>
    )
}
