'use client'

import FilterBar from "@/components/filterBar"
import { ActionButton, Card, ListPage, NewLink } from "@/components/listPage"
import Table from "@/components/table"
import useFilters from "@/components/useFilters"
import usePermission from "@/components/usePermission"

const columns = [{ key: 'Setor', isStrong: true }, 'Filial', { key: 'Usuários', isNumber: true }, { key: 'Equipamentos', isNumber: true }]
const searchFields = ['Setor']
const menuFields = [{ field: 'Filial' }]

export default function Sector({ tableSector }) {
    const permission = usePermission()
    const filters = useFilters(tableSector, { searchFields, menuFields })

    const generation = () => {
        sessionStorage.setItem('dataSector', JSON.stringify(filters.rows.map(({ id, Setor, Filial }) => ({ id, Setor, Filial }))))
        window.open('/sector/report', '_blank')
    }

    return (
        <ListPage title="Setores" actions={<><ActionButton icon="report" onClick={generation}>Relatório</ActionButton>{permission.includes(20) && (<NewLink href="/sector/registerSector">Novo setor</NewLink>)}</>}>
            <Card>
                <FilterBar filters={filters} placeholder="Buscar por setor"></FilterBar>
                <Table columns={columns} data={filters.rows} href={permission.includes(21) && './sector/updateSector'}></Table>
            </Card>
        </ListPage>
    )
}
