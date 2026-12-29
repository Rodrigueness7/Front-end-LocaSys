'use client'

import FilterBar from "@/components/filterBar"
import { ActionButton, Card, ListPage, NewLink } from "@/components/listPage"
import Table from "@/components/table"
import useFilters from "@/components/useFilters"
import usePermission from "@/components/usePermission"

const columns = [
    { key: 'Nome', sub: 'Email', isStrong: true, render: row => `${row['Nome']} ${row['Sobrenome']}` },
    { key: 'Usuario', label: 'Usuário' },
    'CPF',
    'Setor',
    'Perfil'
]
const searchFields = ['Nome', 'Sobrenome', 'Usuario', 'Email']
const menuFields = [{ field: 'Setor' }, { field: 'Perfil' }]

export default function Users({ tableUsers }) {
    const permission = usePermission()
    const filters = useFilters(tableUsers, { searchFields, menuFields })

    const generation = () => {
        sessionStorage.setItem('dataUser', JSON.stringify(filters.rows))
        window.open('/users/report', '_blank')
    }

    return (
        <ListPage title="Usuários" actions={<><ActionButton icon="report" onClick={generation}>Relatório</ActionButton>{permission.includes(11) && (<NewLink href="/users/registerUser">Novo usuário</NewLink>)}</>}>
            <Card>
                <FilterBar filters={filters} placeholder="Buscar por nome, usuário ou email"></FilterBar>
                <Table columns={columns} data={filters.rows} index={true} href={permission.includes(12) && './users/updateUser'}></Table>
            </Card>
        </ListPage>
    )
}
