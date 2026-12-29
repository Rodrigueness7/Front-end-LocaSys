'use client'
import { Card, ListPage, NewLink } from "@/components/listPage"
import Table from "@/components/table"
import usePermission from "@/components/usePermission"

const columns = [
    { key: 'Tipo', isStrong: true },
    ...['Em uso', 'Na reserva', 'Pendentes', 'Inativos', 'Total'].map(key => ({ key, isNumber: true })),
    { key: 'Aluguel por mês', isMoney: true }
]

export default function TypeEquipmet({tableTypeEquipment}) {
    const permission = usePermission()

    return (
        <ListPage title="Tipos de equipamento" actions={permission.includes(49) && (<NewLink href="/typeEquipment/registerTypeEquipment">Novo tipo</NewLink>)}>
            <Card>
                <Table columns={columns} data={tableTypeEquipment} href={permission.includes(50) && './typeEquipment/updateTypeEquipment'}></Table>
            </Card>
        </ListPage>
    )
}
