'use client'

import ImportBadge from "@/components/importBadge"
import { ActionButton, Card, ListPage, NewLink } from "@/components/listPage"
import Table from "@/components/table"
import usePermission from "@/components/usePermission"
import { useMemo } from "react"

const columns = [
    { key: 'Código Filial', label: 'Código' },
    { key: 'Filial', sub: 'Razão Social', isStrong: true },
    'CNPJ',
    { key: 'Setores', isNumber: true },
    { key: 'Equipamentos', isNumber: true },
    { key: 'Última planilha', sub: 'Até', subLabel: 'até ', render: row => row['Última planilha'] && <ImportBadge isMissing={row.isMissing}>{row['Última planilha']}</ImportBadge> }
]

export default function Branch({ tableBranch }) {
    
    const data = useMemo(() => tableBranch.map(item => ({
        idBranch: item.idBranch,
        ['Código Filial']: item.uniqueIdentifier,
        ['Filial']: item.branch,
        ['CNPJ']: item.CNPJ,
        ['Razão Social']: item.corporateName
    })), [tableBranch])
    // Só para a tela. O relatório continua com os dados do cadastro
    const rows = useMemo(() => data.map((row, index) => {
        const { sectors, equipments, lastImport } = tableBranch[index]
        return { ...row, ['Setores']: sectors, ['Equipamentos']: equipments, ['Última planilha']: lastImport?.status, ['Até']: lastImport?.until, isMissing: lastImport?.isMissing }
    }), [data, tableBranch])
    const permission = usePermission()

     const generation = async () => {
            sessionStorage.setItem('dataBranch', JSON.stringify(data))
            window.open(`/branch/report`, '_blank') 
     }

    return (
        <ListPage title="Filiais" actions={<><ActionButton icon="report" onClick={generation}>Relatório</ActionButton>{permission.includes(7) && (<NewLink href="/branch/registerBranch">Nova filial</NewLink>)}</>}>
            <Card>
                <Table columns={columns} data={rows} id={'idBranch'} href={permission.includes(8) && './branch/updateBranch'}></Table>
            </Card>
        </ListPage>
    )
}
