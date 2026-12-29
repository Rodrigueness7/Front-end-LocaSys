'use client'

import DeleteButton from "@/components/deleteButton"
import { TextField } from "@/components/formFields"
import FormPage, { FormBlock, Summary } from "@/components/formPage"
import MessageModal from "@/components/messageModal"
import useForm from "@/components/useForm"
import useSave from "@/components/useSave"
import callApi from "@/utils/callApi"
import { permissionKey, permissionState, togglePermission } from "@/utils/permissionTable"
import { useRouter } from "next/navigation"
import PermissionTable from "./permissionTable"

// Administrador e Usuario: não podem mudar de nome nem ser deletados
const DEFAULT_PROFILES = [1, 2]

// permissions: { id, section, permission, allow }. id é o da permissão ao criar, e o do vínculo com o perfil ao editar.
// totalUsers é null quando a pessoa não pode ver usuários
export default function ProfileForm({ profile, permissions, totalUsers = null, token }) {
    const router = useRouter()
    const { result, isSaving, save, closeResult } = useSave(() => router.push('/profile'))
    const { values, change, isDirty } = useForm({ profile: profile?.profile ?? '', allowed: permissionState(permissions) })
    const { allowed } = values
    const allowOf = (item) => allowed[permissionKey(item.section, item.permission)]
    const isDefault = DEFAULT_PROFILES.includes(profile?.idProfile)

    const create = async () => {
        const saved = await callApi('POST', 'addProfile', token, { profile: values.profile })
        if (saved.error) return saved

        const data = permissions.map(item => ({ profile: values.profile, idPermission: item.id, allow: allowOf(item) }))
        const { error } = await callApi('POST', 'addProfile_permission', token, data)
        return error ? { error: `Perfil criado, mas as permissões não foram gravadas: ${error}`, isSaved: true } : saved
    }

    const update = async () => {
        // A API não deixa mudar o nome de um perfil em uso, mas as permissões podem mudar
        if (values.profile !== profile.profile) {
            const renamed = await callApi('PUT', `updateProfile/${profile.idProfile}`, token, { profile: values.profile })
            if (renamed.error) return renamed
        }
        return callApi('PUT', 'updateProfile_permission', token, permissions.map(item => ({ idProfile_permission: item.id, allow: allowOf(item) })))
    }

    const remove = () => save(async () => {
        // As permissões saem antes do perfil. Sem esta conferência, um perfil em uso ficaria sem nenhuma
        if (totalUsers > 0) return { error: `Este perfil tem ${totalUsers} ${totalUsers === 1 ? 'usuário' : 'usuários'}. Troque o perfil deles antes de deletar` }

        const { error } = await callApi('DELETE', `deleteProfile_permission/${profile.idProfile}`, token)
        return error ? { error } : callApi('DELETE', `deleteProfile/${profile.idProfile}`, token)
    })

    const states = Object.values(allowed)
    const summary = [
        ['Permissões', `${states.filter(Boolean).length} de ${states.length}`],
        ['Vê valores', allowed[permissionKey('equipment', 'Valor')] ? 'Sim' : 'Não'],
        ['Usuários', totalUsers]
    ]

    return (
        <>
            <FormPage icon="shield" title={profile ? `Editar perfil ${profile.profile}` : 'Novo perfil'} back={{ name: 'Perfis', href: '/profile' }}
                actions={profile && !isDefault && (<DeleteButton name={`o perfil ${profile.profile}`} onConfirm={remove}></DeleteButton>)}
                side={<Summary title="Resumo" rows={summary}></Summary>} isDirty={isDirty} isSaving={isSaving} onSubmit={() => save(profile ? update : create)}>
                <FormBlock icon="shield" title="Perfil" text="Um nome que diga quem usa, como Técnico.">
                    <TextField label="Nome do perfil" required={true} maxLength={45} disabled={isDefault} hint={isDefault ? 'Perfil padrão do sistema: o nome não muda' : undefined} value={values.profile} onChange={name => change({ profile: name })}></TextField>
                </FormBlock>
                <PermissionTable items={permissions} allowed={allowed} onToggle={(section, action, checked) => change({ allowed: togglePermission(allowed, section, action, checked) })}></PermissionTable>
            </FormPage>
            <MessageModal result={result} onClose={closeResult}></MessageModal>
        </>
    )
}
