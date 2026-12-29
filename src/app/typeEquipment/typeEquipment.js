'use client'
import { ActionButton, Card, ListPage } from "@/components/listPage"
import Table from "@/components/table"
import usePermission from "@/components/usePermission"
import { useRouter } from "next/navigation"
import { useState } from "react"
import TypeDialog from "./typeDialog"

const columns = [
    { key: 'Tipo', isStrong: true },
    ...['Em uso', 'Na reserva', 'Pendentes', 'Inativos', 'Total'].map(key => ({ key, isNumber: true })),
    { key: 'Aluguel por mês', isMoney: true }
]

export default function TypeEquipmet({ tableTypeEquipment, token }) {
    const router = useRouter()
    // Tipo aberto na janela. {} é um novo
    const [editing, setEditing] = useState(null)
    const permission = usePermission()

    return (
        <ListPage title="Tipos de equipamento" actions={permission.includes(49) && (<ActionButton icon="plus" primary={true} onClick={() => setEditing({})}>Novo tipo</ActionButton>)}>
            <Card>
                <Table columns={columns} data={tableTypeEquipment} onEdit={permission.includes(50) && setEditing}></Table>
            </Card>
            {editing && (<TypeDialog type={editing} token={token} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); router.refresh() }}></TypeDialog>)}
        </ListPage>
    )
}
