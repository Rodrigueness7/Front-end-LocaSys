'use client'
import { Card, FilterInput, FilterSelect, Filters, ListPage } from "@/components/listPage"
import Table from "@/components/table";
import { useState, useCallback, useMemo } from "react";

const columns = [{ key: 'Usuário', isStrong: true }, 'Ação', 'Descrição', 'Data']

export default function Logs(data) {

    const [dataState, setDataState] = useState(data.data)
    const [user, setUser] = useState('')
    const [action, setAction] = useState('')
    const [initDate, setInitDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const toIso = d => d.split('/').reverse().join('-')

    const handleUser = (e) => {
        setUser(e.target.value)
    }

    const handleAction = (e) => {
        setAction(e.target.value)
    }

    const handleInitDate = (e) => {
        setInitDate(e.target.value)
    }

    const handleEndDate = (e) => {
        setEndDate(e.target.value)
    }



    const filterLog = () => {
        return data.data.filter((item) => {
            return(
                (user ? item['Usuário'] == user : true) &&
                (action ? item['Ação'] === action : true) &&
                (initDate ? toIso(item['Data']) >= toIso(initDate) : true) &&
                (endDate ? toIso(item['Data']) <= toIso(endDate) : true) 
            )
        })
    }
    
    const getOptions = useCallback((field, ignore = '') => {
        const dataFilter = data.data.filter((item) =>
            (user && ignore != 'Usuário' ? item['Usuário'] == user : true) &&
            (action && ignore != 'Ação' ? item['Ação'] === action : true)
        );
        const options = dataFilter.map(item => item[field]);
        return [...new Set(options)];
    }, [user, action, data.data]);

     const optionsUser = useMemo(() => getOptions('Usuário', 'Usuário'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
    });

    const optionsAction = useMemo(() => getOptions('Ação', 'Ação'), [getOptions]).sort((a, b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
    });

    const searchLog = (e) => {
        e.preventDefault()
        if(initDate > endDate) {
            alert('Data inicial não pode ser maior que data final.')
            return
        }
        setDataState(filterLog())
    }
    
   
    return (
        <ListPage title="Log">
            <Card>
                <Filters onSubmit={searchLog}>
                    <FilterSelect label={'Usuário'} name={'user'} datas={optionsUser} value={user} onchange={handleUser}></FilterSelect>
                    <FilterSelect label={'Ação'} name={'action'} datas={optionsAction} value={action} onchange={handleAction}></FilterSelect>
                    <FilterInput label={'Data Inicial'} type={'date'} name={'initDate'} value={initDate} onchange={handleInitDate} required={endDate !== ''}></FilterInput>
                    <FilterInput label={'Data Final'} type={'date'} name={'endDate'} value={endDate} onchange={handleEndDate} required={initDate !== ''}></FilterInput>
                </Filters>
                <Table columns={columns} data={dataState}></Table>
            </Card>
        </ListPage>
    )
}
