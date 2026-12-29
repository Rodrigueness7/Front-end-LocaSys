'use client'

import { Card, FilterInput, FilterSelect, Filters, ListPage, primaryButton, secondaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"

// O id aparece porque há um filtro por ele
const columns = [{ key: 'id', label: 'Id' }, { key: 'Setor', isStrong: true }, 'Filial', { key: 'Usuários', isNumber: true }, { key: 'Equipamentos', isNumber: true }]

export default function Sector({ tableSector }) {

    const router = useRouter()
    const [dataSector, setDataSector] = useState(tableSector)
    const [id, setId] = useState('')
    const [sector, setSector] = useState('')
    const [branch, setBranch] = useState('')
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
        return tableSector.filter((item) => {
            return (
                (id ? item.id == id : true) &&
                (sector ? item['Setor'] === sector : true) &&
                (branch ? item['Filial'] === branch : true)
            )
        })
    }

    const getOptions = useCallback((field, ignore) => {
        const dataFilter = tableSector.filter((item) =>
            (sector && ignore != 'Setor' ? item['Setor'] === sector : true) &&
            (branch && ignore != 'Filial' ? item['Filial'] === branch : true)
        )

        const options = dataFilter.map(item => item[field])
        return [... new Set(options)]
    }, [branch, sector, tableSector]);

    const optionsSector = useMemo(() => getOptions('Setor', 'Setor'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();  
        if (nameA < nameB) {
            return -1;
        }   
        if (nameA > nameB) {
            return 1;
        }
    });

    const optionsBranch = useMemo(() => getOptions('Filial', 'Filial'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
    });

    const changeId = (e) => {setId(e.target.value)}

    const changeSector = (e) => {setSector(e.target.value)}

    const changeBranch = (e) => {setBranch(e.target.value)}

    const searchSector = (e) => {
        e.preventDefault()
        setDataSector(filter())
    }

    const generation = async () => {
        sessionStorage.setItem('dataSector', JSON.stringify(dataSector.map(({ id, Setor, Filial }) => ({ id, Setor, Filial }))))
       window.open(`/sector/report`, '_blank') 
 }

    return (
        <ListPage title="Setores" actions={<><button type="button" className={secondaryButton} onClick={generation}>Gerar relatório</button>{permission.find(number => number == '20') && (<Link href={'../sector/registerSector'} className={primaryButton}>Novo setor</Link>)}</>}>
            <Card>
                <Filters onSubmit={searchSector}>
                    <FilterInput label={'Id'} name={'idSector'} value={id} onchange={changeId} width={'w-24'}></FilterInput>
                    <FilterSelect label={'Setor'} name={'sector'} datas={optionsSector} value={sector} onchange={changeSector}></FilterSelect>
                    <FilterSelect label={'Filial'} name={'branch'} datas={optionsBranch} value={branch} onchange={changeBranch}></FilterSelect>
                </Filters>
                <Table columns={columns} data={dataSector} href={permission.find(number => number == '21') && './sector/updateSector'}></Table>
            </Card>
        </ListPage>
    )
}
