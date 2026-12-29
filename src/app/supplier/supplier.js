'use client'

import { Card, FilterInput, Filters, ListPage, primaryButton, secondaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

const columns = [
    { key: 'Fornecedor', sub: 'Contato', isStrong: true },
    { key: 'Email', sub: 'Telefone' },
    'CNPJ',
    { key: 'Endereço', sub: 'Cep' },
    { key: 'Cidade', sub: 'Estado' },
    { key: 'Equipamentos', isNumber: true }
]

export default function Supplier({ tableSupplier }) {
    const router = useRouter()
    const [dataSupplier, setDataSupplier] = useState(tableSupplier)
    const [supplier, setSupplier] = useState('')
    const [permission, setPermission] = useState([])

        useEffect(() => {
            let data = localStorage.getItem('permission')
            if (!data) {
                return router.push('/login')
            }
            let number = data.split(',').map(number => number)
            setPermission(number)
        }, [router])


    const filter = () => {
        return tableSupplier.filter((item) => {
            return (
                (supplier ? item['Fornecedor'].toLowerCase() == supplier.toLowerCase().trim() : true)
            )
        })
    }

    const changeSupplier = (e) => {
        setSupplier(e.target.value)
    }

    const searchSupplier = (e) => {
        e.preventDefault()
        setDataSupplier(filter())
    }

    const generation = async () => {
        sessionStorage.setItem('dataSupplier', JSON.stringify(tableSupplier.map(({ Equipamentos, ...item }) => item)))

        if(tableSupplier.length <= 0) {
            return alert('Não há dados para gerar relatório')
        }
       window.open(`/supplier/report`, '_blank') 
 }

    return (
        <ListPage title="Fornecedores" actions={<><button type="button" className={secondaryButton} onClick={generation}>Gerar relatório</button>{permission.find(number => number == '45') && (<Link href={'../supplier/registerSupplier'} className={primaryButton}>Novo fornecedor</Link>)}</>}>
            <Card>
                <Filters onSubmit={searchSupplier}>
                    <FilterInput label={'Fornecedor'} name={'supplier'} value={supplier} onchange={changeSupplier} width={'w-56'}></FilterInput>
                </Filters>
                <Table columns={columns} data={dataSupplier} href={permission.find(number => number == '46') && './supplier/updateSupplier'}></Table>
            </Card>
        </ListPage>
    )
}
