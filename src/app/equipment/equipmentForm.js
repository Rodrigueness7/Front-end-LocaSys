'use client'

import DeleteButton from "@/components/deleteButton"
import EquipmentTimeline from "@/components/equipmentTimeline"
import { CheckField, ChoiceField, SelectField, TextField } from "@/components/formFields"
import FormPage, { FormBlock, Summary } from "@/components/formPage"
import MessageModal from "@/components/messageModal"
import situationColors from "@/components/situationColors"
import useForm from "@/components/useForm"
import useSave from "@/components/useSave"
import callApi from "@/utils/callApi"
import { onlySectorOf, sectorOptions, userOptions } from "@/utils/equipmentPlace"
import equipmentTimeline from "@/utils/equipmentTimeline"
import fetchData from "@/utils/fetchData"
import { formatMoney, parseMoney } from "@/utils/money"
import { useRouter } from "next/navigation"
import { useMemo } from "react"
import { ReactivateButton, ReplaceButton, ReturnButton } from "./equipmentActions"

const ACTIVE = 1, INACTIVE = 2, PENDING = 3, RESERVE = 4, RETURNED = 5
// Nessas situações o equipamento não fica com ninguém
const WITHOUT_USER = [INACTIVE, RESERVE]

const toOptions = (items, id, name) => items.map(item => ({ id: item[id], name: item[name] })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
const nameOf = (options, id) => options.find(item => item.id === id)?.name ?? ''

// equipment é o que está em edição, e sem ele a tela cadastra um novo.
// lists: { users, usersSectors, branches, sectors, suppliers, types, situations }. history é null para quem não pode ver
export default function EquipmentForm({ equipment, equipments = [], history, lists, canSeeValue = true, token }) {
    const { users, usersSectors, branches, sectors, suppliers, types, situations } = lists
    const router = useRouter()
    const { result, isSaving, save, closeResult } = useSave(() => router.push('/equipment'))
    const { values, change, isDirty } = useForm({
        codProd: String(equipment?.codProd ?? ''),
        hasNoCode: Boolean(equipment) && equipment.codProd == null,
        equipment: equipment?.equipment ?? '',
        idTypeEquipment: equipment?.['TypeEquipment'].idTypeEquipment ?? null,
        idSupplier: equipment?.['Supplier'].idSupplier ?? null,
        value: equipment?.value == null ? '' : formatMoney(equipment.value),
        entryDate: equipment?.entryDate.slice(0, 10) ?? '',
        idSituation: equipment?.['Situation']?.idSituation ?? ACTIVE,
        idBranch: equipment?.['Branch'].idBranch ?? null,
        idSector: equipment?.['Sector']?.idSector ?? null,
        idUser: equipment?.['User']?.idUser ?? null
    })
    const { idSituation, idBranch, idSector, idUser } = values
    const isReturned = equipment?.returnDate != null || equipment?.['Situation']?.idSituation === RETURNED
    const hasPlace = !WITHOUT_USER.includes(idSituation)
    // Inativo não pode ter os dados alterados, só a situação
    const isLocked = isReturned || idSituation === INACTIVE

    const options = {
        types: toOptions(types, 'idTypeEquipment', 'typeEquipment'),
        suppliers: toOptions(suppliers, 'idSupplier', 'supplier'),
        branches: toOptions(branches, 'idBranch', 'branch'),
        situations: (equipment ? [ACTIVE, RESERVE, PENDING, INACTIVE] : [ACTIVE, RESERVE]).map(id => ({ id, name: situations.find(item => item.idSituation === id)?.situation })).filter(item => item.name)
    }
    // Setor de outra filial ou usuário deletado continuam aparecendo enquanto a filial não muda
    const isSameBranch = idBranch === equipment?.['Branch'].idBranch
    const currentSector = isSameBranch && equipment['Sector'] ? { id: equipment['Sector'].idSector, name: equipment['Sector'].sector } : null
    const currentUser = isSameBranch && equipment['User'] && idSector === (currentSector?.id ?? null) ? { id: equipment['User'].idUser, name: equipment['User'].username } : null
    const placeData = { users, sectors, usersSectors, idBranch }
    const listSector = sectorOptions(sectors, idBranch, currentSector)
    const listUser = userOptions({ ...placeData, idSector }, currentUser)

    const changeSituation = (id) => change(WITHOUT_USER.includes(id) ? { idSituation: id, idSector: null, idUser: null } : { idSituation: id })
    const changeSector = (id) => {
        const stays = userOptions({ ...placeData, idSector: id }).some(item => item.id === idUser)
        change({ idSector: id, idUser: stays ? idUser : null })
    }
    const changeUser = (id) => change({ idUser: id, idSector: idSector ?? onlySectorOf(placeData, id) })

    const steps = useMemo(() => history && equipmentTimeline(history), [history])

    const submit = () => save(async () => {
        const { hasNoCode, value, ...rest } = values
        const place = hasPlace ? { idSector, idUser } : { idSector: null, idUser: null }
        const data = { ...rest, ...place, codProd: hasNoCode ? null : Number(values.codProd), value: canSeeValue ? parseMoney(value) : null }

        const saved = equipment
            ? await callApi('PUT', `updateEquipment/${equipment.idEquipment}`, token, { ...data, updatedAt: equipment.updatedAt })
            : await callApi('POST', 'addEquipment', token, data)
        if (saved.error) return saved

        let idEquipment = equipment?.idEquipment
        if (!equipment) {
            const current = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findAllEquipment`, token)
            // Sem código, o que acabou de ser cadastrado é o de maior id com esse nome
            idEquipment = current.filter(item => hasNoCode ? item.codProd == null && item.equipment === values.equipment : item.codProd === data.codProd)
                .reduce((last, item) => Math.max(last, item.idEquipment), 0)
        }

        const { error } = await callApi('POST', 'addEquipmentHistory', token, {
            idEquipment, reason: null, idBranch, ...place, value: data.value ?? 0, entryDate: values.entryDate, returnDate: null
        })
        return error ? { error: `Equipamento salvo, mas o histórico não foi gravado: ${error}`, isSaved: true } : saved
    })

    const remove = () => save(() => callApi('PUT', `deleteEquipment/${equipment.idEquipment}`, token, { deletedAt: new Date().toISOString(), updatedAt: equipment.updatedAt }))

    const situation = situations.find(item => item.idSituation === (isReturned ? RETURNED : equipment?.['Situation']?.idSituation))?.situation
    const code = equipment?.codProd ?? '(sem código)'
    const actions = equipment && (
        <>
            <span className={`px-2.5 py-1 rounded-full text-[13px] font-semibold ${situationColors[situation] ?? 'bg-slate-200 text-slate-700'}`}>{situation}</span>
            {isReturned ? <ReactivateButton equipment={equipment} branches={options.branches} token={token} save={save}></ReactivateButton> : (
                <>
                    <ReplaceButton equipment={equipment} equipments={equipments} token={token} save={save}></ReplaceButton>
                    <ReturnButton equipment={equipment} token={token} save={save}></ReturnButton>
                    <DeleteButton name={`o equipamento ${code}`} onConfirm={remove}></DeleteButton>
                </>
            )}
        </>
    )
    const side = equipment
        ? steps && (<><h2 className="mb-4 font-bold">Com quem esteve</h2><EquipmentTimeline steps={steps}></EquipmentTimeline></>)
        : (<Summary title="Resumo" rows={[
            ['Código', values.hasNoCode ? 'Sem código' : values.codProd || '—'],
            ['Equipamento', values.equipment || '—'],
            ['Situação', nameOf(options.situations, idSituation)],
            ['Filial', nameOf(options.branches, idBranch) || '—'],
            ['Setor', hasPlace ? nameOf(listSector, idSector) || '—' : 'Sem setor'],
            ['Usuário', hasPlace ? nameOf(listUser, idUser) || '—' : 'Sem usuário'],
            ['Valor', values.value]
        ]}></Summary>)

    return (
        <>
            <FormPage icon="equipment" title={equipment ? `Editar equipamento ${code}` : 'Novo equipamento'} subtitle={equipment && [equipment.equipment, equipment['Branch'].branch, equipment['Sector']?.sector].filter(Boolean).join(' · ')}
                back={{ name: 'Equipamentos', href: '/equipment' }} actions={actions} side={side} isDirty={isDirty} isSaving={isSaving} onSubmit={isReturned ? undefined : submit}>
                {isReturned && (<p className="px-5 py-3.5 bg-amber-50 border border-amber-300 rounded-xl text-[15px] text-amber-900">Este equipamento foi devolvido{equipment.returnDate && ` em ${equipment.returnDate.slice(0, 10).split('-').reverse().join('/')}`}. Para alterar os dados, use Reativar.</p>)}
                <FormBlock icon="equipment" title="Equipamento" text="O que é, de quem foi alugado e quanto custa por mês." columns={3}>
                    <TextField label="Código" required={!values.hasNoCode} onlyDigits={true} maxLength={10} disabled={Boolean(equipment) || values.hasNoCode} placeholder={values.hasNoCode ? 'Sem código' : undefined} value={values.codProd} onChange={codProd => change({ codProd })}></TextField>
                    <TextField label="Equipamento" required={true} maxLength={80} disabled={isLocked} value={values.equipment} onChange={name => change({ equipment: name })}></TextField>
                    <SelectField label="Tipo" required={true} disabled={isLocked} options={options.types} value={values.idTypeEquipment} onChange={idTypeEquipment => change({ idTypeEquipment })}></SelectField>
                    <SelectField label="Fornecedor" required={true} disabled={isLocked} options={options.suppliers} value={values.idSupplier} onChange={idSupplier => change({ idSupplier })}></SelectField>
                    {canSeeValue && (<TextField label="Valor" required={true} inputMode="decimal" maxLength={13} pattern="[0-9.]+(,[0-9]{1,2})?" title="Use vírgula para os centavos, como 11,50" disabled={isLocked} value={values.value} onChange={value => change({ value: value.replace(/[^\d,]/g, '') })}></TextField>)}
                    <TextField label="Data de entrada" type="date" required={true} disabled={isLocked} value={values.entryDate} onChange={entryDate => change({ entryDate })}></TextField>
                    {!equipment && (<div className="sm:col-span-2 xl:col-span-3"><CheckField label="Equipamento sem código" checked={values.hasNoCode} onChange={hasNoCode => change({ hasNoCode, codProd: '' })}></CheckField></div>)}
                </FormBlock>
                <FormBlock icon="place" title="Onde está" text={idSituation === INACTIVE ? 'Inativo fica sem usuário e sem setor.' : 'Filial, setor e quem usa o equipamento.'} columns={3}>
                    {!isReturned && (<div className="sm:col-span-2 xl:col-span-3"><ChoiceField label="Situação" name="situation" options={options.situations} value={idSituation} onChange={changeSituation}></ChoiceField></div>)}
                    <SelectField label="Filial" required={true} disabled={isLocked} options={options.branches} value={idBranch} onChange={id => change({ idBranch: id, idSector: null, idUser: null })}></SelectField>
                    {hasPlace && !isReturned && (
                        <>
                            <SelectField label="Setor" required={idSituation === ACTIVE} disabled={!idBranch} options={listSector} value={idSector} onChange={changeSector}></SelectField>
                            <SelectField label="Usuário" required={idSituation === ACTIVE} disabled={!idBranch} options={listUser} value={idUser} onChange={changeUser}></SelectField>
                        </>
                    )}
                </FormBlock>
            </FormPage>
            <MessageModal result={result} onClose={closeResult}></MessageModal>
        </>
    )
}
