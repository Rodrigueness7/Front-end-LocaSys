'use client'

import FilterBar from "@/components/filterBar"
import { ActionButton, Card, ListPage, NewLink } from "@/components/listPage"
import Table from "@/components/table"
import useFilters from "@/components/useFilters"
import usePermission from "@/components/usePermission"

const columns = [
    { key: 'Fornecedor', sub: 'Contato', isStrong: true },
    { key: 'Email', sub: 'Telefone' },
    'CNPJ',
    { key: 'Endereço', sub: 'Cep' },
    { key: 'Cidade', sub: 'Estado' },
    { key: 'Equipamentos', isNumber: true }
]
const searchFields = ['Fornecedor', 'Contato', 'CNPJ', 'Cidade']

export default function Supplier({ tableSupplier }) {
    const permission = usePermission()
    const filters = useFilters(tableSupplier, { searchFields })

    const generation = () => {
        if (filters.rows.length === 0) {
            return alert('Não há dados para gerar relatório')
        }
        sessionStorage.setItem('dataSupplier', JSON.stringify(filters.rows.map(({ Equipamentos, ...item }) => item)))
        window.open('/supplier/report', '_blank')
    }

    return (
        <ListPage title="Fornecedores" actions={<><ActionButton icon="report" onClick={generation}>Relatório</ActionButton>{permission.includes(45) && (<NewLink href="/supplier/registerSupplier">Novo fornecedor</NewLink>)}</>}>
            <Card>
                <FilterBar filters={filters} placeholder="Buscar por fornecedor, contato, CNPJ ou cidade"></FilterBar>
                <Table columns={columns} data={filters.rows} href={permission.includes(46) && './supplier/updateSupplier'}></Table>
            </Card>
        </ListPage>
    )
}
