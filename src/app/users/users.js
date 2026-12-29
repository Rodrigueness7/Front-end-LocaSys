'use client'

import { Card, FilterSelect, Filters, ListPage, primaryButton, secondaryButton } from "@/components/listPage"
import Table from "@/components/table"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"


const columns = [
    { key: 'Nome', sub: 'Email', isStrong: true, render: row => `${row['Nome']} ${row['Sobrenome']}` },
    { key: 'Usuario', label: 'Usuário' },
    'CPF',
    'Setor',
    'Perfil'
]

export default function Users({ tableUsers }) {


    const router = useRouter()
    const [dataUsers, setDataUsers] = useState(tableUsers)
    const [firstName, setFirstName] = useState('')
    const [username, setUsername] = useState('')
    const [sector, setSector] = useState('')
    const [profile, setProfile] = useState('')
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
        return tableUsers.filter((item) => {
            return (
                (firstName ? item['Nome'] === firstName : true) &&
                (username ? item['Usuario'] === username : true) &&
                (sector ? item['Setor'] === sector : true) &&
                (profile ? item['Perfil'] === profile : true)
            )
        })
    }


    const getOptions = useCallback((field, ignore = '') => {
        const dataFilter = tableUsers.filter((item) =>
            (firstName && ignore != 'Nome' ? item['Nome'] === firstName : true) &&
            (username && ignore != 'Usuario' ? item['Usuario'] === username : true) &&
            (sector && ignore != 'Setor' ? item['Setor'] === sector : true) &&
            (profile && ignore != 'Perfil' ? item['Perfil'] === profile : true)
        )

        const options = dataFilter.map(item => item[field])
        return [... new Set(options)]
    }, [firstName, username, sector, profile, tableUsers])

    const optionsFirstName = useMemo(() => getOptions('Nome', 'Nome'), [getOptions]).sort((a,b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();  
        if (nameA < nameB) {
            return -1;
        }   
        if (nameA > nameB) {
            return 1;
        }       
        })

    const optionsUsername = useMemo(() => getOptions('Usuario', 'Usuario'), [getOptions]).sort((a,b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();      
        if (nameA < nameB) {
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }   
        })

    const optionsSector = useMemo(() => getOptions('Setor', 'Setor'), [getOptions]).sort((a,b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();
        if (nameA < nameB) {
            return -1;
        }   
        if (nameA > nameB) {
            return 1;       
        }   
        })
    const optionsProfile = useMemo(() => getOptions('Perfil', 'Perfil'), [getOptions]).sort((a,b) => {
        const nameA = a.toUpperCase();
        const nameB = b.toUpperCase();  
        if (nameA < nameB) {
            return -1;
        }   
        if (nameA > nameB) {
            return 1;
        }       
        })

    const changeFirstName = (e) => {
        let newFirstName = e.target.value
        if (newFirstName === '' || newFirstName.length <= 20) {
            setFirstName(newFirstName)
        }
    }


    const changeUsername = (e) => {
        let newUsername = e.target.value
        if (newUsername === '' || newUsername.length <= 20) {
            setUsername(newUsername)
        }

    }

    const changeSector = (e) => { setSector(e.target.value) }
    const changeProfile = (e) => { setProfile(e.target.value) }

    const searchUser = (e) => {
        e.preventDefault()
        setDataUsers(filter())

    }

    const generation = () => {
        sessionStorage.setItem('dataUser', JSON.stringify(dataUsers))
           window.open('/users/report', '_blank') 
    }


    return (
        <ListPage title="Usuários" actions={<><button type="button" className={secondaryButton} onClick={generation}>Gerar relatório</button>{permission.find(number => number == '11') && (<Link href={'../users/registerUser'} className={primaryButton}>Novo usuário</Link>)}</>}>
            <Card>
                <Filters onSubmit={searchUser}>
                    <FilterSelect label={'Nome'} name={'firstName'} datas={optionsFirstName} value={firstName} onchange={changeFirstName}></FilterSelect>
                    <FilterSelect label={'Usuário'} name={'username'} datas={optionsUsername} value={username} onchange={changeUsername}></FilterSelect>
                    <FilterSelect label={'Setor'} name={'sector'} datas={optionsSector} value={sector} onchange={changeSector}></FilterSelect>
                    <FilterSelect label={'Perfil'} name={'profile'} datas={optionsProfile} value={profile} onchange={changeProfile}></FilterSelect>
                </Filters>
                <Table columns={columns} data={dataUsers} index={true} href={permission.find(number => number == '12') && './users/updateUser'}></Table>
            </Card>
        </ListPage>
    )
}
