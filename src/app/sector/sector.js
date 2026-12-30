'use client'

import FilterBar from "@/components/filterBar"
import { ActionButton, Card, ListPage } from "@/components/listPage"
import Table from "@/components/table"
import useFilters from "@/components/useFilters"
import usePermission from "@/components/usePermission"
import { useRouter } from "next/navigation"
import { useState } from "react"
import SectorDialog from "./sectorDialog"

const columns = [{ key: 'Setor', isStrong: true }, 'Filial', { key: 'Usuários', isNumber: true }, { key: 'Equipamentos', isNumber: true }]
const searchFields = ['Setor']
const menuFields = [{ field: 'Filial' }]

export default function Sector({ tableSector, branches, token }) {
    const router = useRouter()
    // Setor aberto na janela. {} é um novo
    const [editing, setEditing] = useState(null)
    const permission = usePermission()
    const filters = useFilters(tableSector, { searchFields, menuFields })

    const generation = () => {
        sessionStorage.setItem('dataSector', JSON.stringify(filters.rows.map(({ id, Setor, Filial }) => ({ id, Setor, Filial }))))
        window.open('/sector/report', '_blank')
    }

    return (
        <ListPage title="Setores" actions={<><ActionButton icon="report" onClick={generation}>Relatório</ActionButton>{permission.includes(20) && (<ActionButton icon="plus" primary={true} onClick={() => setEditing({})}>Novo setor</ActionButton>)}</>}>
            <Card>
                <FilterBar filters={filters} placeholder="Buscar por setor"></FilterBar>
                <Table columns={columns} data={filters.rows} onEdit={permission.includes(21) && setEditing}></Table>
            </Card>
            {editing && (<SectorDialog sector={editing} branches={branches} token={token} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); router.refresh() }}></SectorDialog>)}
        </ListPage>
    )
}
