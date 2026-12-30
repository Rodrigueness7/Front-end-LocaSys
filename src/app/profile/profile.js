'use client'

import { Card, ListPage, NewLink } from "@/components/listPage"
import Table from "@/components/table"
import usePermission from "@/components/usePermission"

const columns = [
    { key: 'Perfil', isStrong: true },
    { key: 'Usuários', isNumber: true },
    { key: 'Permissões', isNumber: true, render: row => `${row['Permissões']} de ${row.total}` }
]

export default function Profile({tableProfile}) {
    const permission = usePermission()

    return (
        <ListPage title="Perfis" actions={permission.includes(16) && (<NewLink href="/profile/registerProfile">Novo perfil</NewLink>)}>
            <Card>
                <Table columns={columns} data={tableProfile} href={permission.includes(17) && './profile/updateProfile'}></Table>
            </Card>
        </ListPage>
    )
}
