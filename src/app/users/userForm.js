'use client'

import DeleteButton from "@/components/deleteButton"
import { SelectField, TextField } from "@/components/formFields"
import FormPage, { FormBlock, Summary } from "@/components/formPage"
import MessageModal from "@/components/messageModal"
import useForm from "@/components/useForm"
import usePermission from "@/components/usePermission"
import useSave from "@/components/useSave"
import callApi from "@/utils/callApi"
import fetchData from "@/utils/fetchData"
import { sectorLabel } from "@/utils/userSectors"
import { useRouter } from "next/navigation"
import SectorPicker from "./sectorPicker"

const PASSWORD = 14

// Primeiro inclui, depois remove: se a inclusão falhar, o usuário não fica sem setor
const saveSectors = async (idUser, idsToAdd, linksToRemove, token) => {
    for (const idSector of idsToAdd) {
        const { error } = await callApi('POST', 'addUser_sector', token, { idUser, idSector })
        if (error) return error
    }
    for (const { idUserSector } of linksToRemove) {
        const { error } = await callApi('DELETE', `deleteUser_sector/${idUserSector}`, token)
        if (error) return error
    }
}

// user é o usuário em edição. Sem ele, a tela cadastra um novo
export default function UserForm({ user, users = [], sectors, profiles, usersSectors = [], token }) {
    const router = useRouter()
    const permission = usePermission()
    const { result, isSaving, save, closeResult } = useSave(() => router.push('/users'))
    const links = usersSectors.filter(item => item.idUser === user?.idUser)
    const { values, change, isDirty } = useForm({
        firstName: user?.firstName ?? '',
        lastName: user?.lastName ?? '',
        cpf: user?.cpf ?? '',
        username: user?.username ?? '',
        idProfile: user?.idProfile ?? null,
        email: user?.email ?? '',
        confirmationEmail: user?.email ?? '',
        password: '',
        confirmationPassword: '',
        sectors: [...new Set(links.map(item => item.idSector))]
    })

    // Setor deletado que o usuário ainda tem continua na lista, para poder ser tirado
    const sectorOptions = [
        ...links.filter(link => !sectors.some(item => item.idSector === link.idSector)).map(link => ({ id: link.idSector, name: link['Sector']?.sector ?? '' })),
        ...sectors.map(item => ({ id: item.idSector, name: sectorLabel(sectors, item.idSector) }))
    ].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    const selectedProfile = profiles.find(item => item.id === values.idProfile)
    const fullName = `${values.firstName} ${values.lastName}`.trim()

    const submit = () => save(async () => {
        if (!user && users.some(item => item.username === values.username)) return { error: 'Usuário já cadastrado' }
        if (values.sectors.length === 0) return { error: 'Selecione pelo menos um setor' }
        if (values.email !== values.confirmationEmail) return { error: 'O email e a confirmação estão diferentes' }
        if (values.password !== values.confirmationPassword) return { error: 'A senha e a confirmação estão diferentes' }

        const { sectors: idsSector, ...data } = values
        // Na edição, senha vazia mantém a atual
        if (user && data.password === '') Object.assign(data, { password: null, confirmationPassword: null })

        const saved = await callApi(user ? 'PUT' : 'POST', user ? `updateUser/${user.idUser}` : 'addUser', token, data)
        if (saved.error) return saved

        let idUser = user?.idUser
        if (!user) {
            const current = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllUser`, token)
            idUser = current.find(item => item.username === values.username)?.idUser
        }

        const linked = links.map(item => item.idSector)
        const error = await saveSectors(idUser, idsSector.filter(id => !linked.includes(id)), links.filter(item => !idsSector.includes(item.idSector)), token)
        return error ? { error: `Usuário salvo, mas houve erro nos setores: ${error}`, isSaved: true } : saved
    })

    const remove = () => save(() => callApi('PUT', `inactivateUser/${user.idUser}`, token, { deletionDate: new Date().toLocaleDateString('pt-BR') }))

    const side = (
        <>
            <div className="mb-4 flex items-center gap-3">
                <span className="shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-indigo-600 text-white text-lg font-bold">{`${values.firstName.trim()[0] ?? ''}${values.lastName.trim()[0] ?? ''}`.toUpperCase() || '?'}</span>
                <div className="min-w-0"><strong className="block break-words">{fullName || 'Sem nome'}</strong><span className="text-sm text-slate-600 break-words">{values.username}</span></div>
            </div>
            <Summary title="Resumo" rows={[
                ['Perfil', selectedProfile?.name ?? 'Não escolhido'],
                ['Permissões', selectedProfile?.permissions],
                ['Setores', values.sectors.length === 0 ? 'Nenhum' : sectorOptions.filter(item => values.sectors.includes(item.id)).map(item => item.name).join(', ')]
            ]}></Summary>
        </>
    )

    return (
        <>
            <FormPage icon="person" title={user ? `Editar usuário ${user.username}` : 'Novo usuário'} subtitle={user ? `${user.firstName} ${user.lastName}` : 'Preencha os dados e confira o resumo'} back={{ name: 'Usuários', href: '/users' }}
                actions={user && (<DeleteButton name={`o usuário ${user.username}`} onConfirm={remove}></DeleteButton>)} side={side} isDirty={isDirty} isSaving={isSaving} onSubmit={submit}>
                <FormBlock icon="person" title="Dados pessoais" text="Nome completo e CPF." columns={3}>
                    <TextField label="Nome" required={true} maxLength={20} value={values.firstName} onChange={firstName => change({ firstName })}></TextField>
                    <TextField label="Sobrenome" required={true} maxLength={20} value={values.lastName} onChange={lastName => change({ lastName })}></TextField>
                    <TextField label="CPF" hint="Só números" onlyDigits={true} maxLength={11} value={values.cpf} onChange={cpf => change({ cpf })}></TextField>
                </FormBlock>
                <FormBlock icon="key" title="Acesso" text="O perfil define o que a pessoa pode ver e alterar.">
                    <TextField label="Usuário" required={true} maxLength={20} value={values.username} onChange={username => change({ username })}></TextField>
                    <SelectField label="Perfil" required={true} options={profiles} value={values.idProfile} onChange={idProfile => change({ idProfile })}></SelectField>
                    <TextField label="Email" type="email" maxLength={50} value={values.email} onChange={email => change({ email })}></TextField>
                    <TextField label="Confirmação do email" type="email" required={values.email !== ''} maxLength={50} value={values.confirmationEmail} onChange={confirmationEmail => change({ confirmationEmail })}></TextField>
                    {(!user || permission.includes(PASSWORD)) && (
                        <>
                            <TextField label="Senha" type="password" required={!user} maxLength={22} hint={user ? 'Deixe vazia para manter a atual' : '8 ou mais caracteres, com letra, número e símbolo'} value={values.password} onChange={password => change({ password })}></TextField>
                            <TextField label="Confirmação da senha" type="password" required={values.password !== ''} maxLength={22} value={values.confirmationPassword} onChange={confirmationPassword => change({ confirmationPassword })}></TextField>
                        </>
                    )}
                </FormBlock>
                <FormBlock icon="home" title="Onde trabalha" text="Marque um ou mais setores." columns={1}>
                    <SectorPicker options={sectorOptions} selected={values.sectors} onChange={ids => change({ sectors: ids })}></SectorPicker>
                </FormBlock>
            </FormPage>
            <MessageModal result={result} onClose={closeResult}></MessageModal>
        </>
    )
}
