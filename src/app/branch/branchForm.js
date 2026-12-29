'use client'

import DeleteButton from "@/components/deleteButton"
import { CheckField, SelectField, TextField } from "@/components/formFields"
import FormPage, { FormBlock, Summary } from "@/components/formPage"
import MessageModal from "@/components/messageModal"
import useForm from "@/components/useForm"
import usePermission from "@/components/usePermission"
import useSave from "@/components/useSave"
import callApi from "@/utils/callApi"
import { useRouter } from "next/navigation"

// branch é a filial em edição. Sem ela, a tela cadastra uma nova
export default function BranchForm({ branch, branches, summary, token }) {
    const router = useRouter()
    const permission = usePermission()
    const { result, isSaving, save, closeResult } = useSave(() => router.push('/branch'))
    const { values, change, isDirty } = useForm({
        uniqueIdentifier: String(branch?.uniqueIdentifier ?? ''),
        branch: branch?.branch ?? '',
        CNPJ: branch?.CNPJ ?? '',
        corporateName: branch?.corporateName ?? '',
        hasHeadquarter: branch?.headquarter != null,
        headquarter: branch?.headquarter ?? null
    })
    const options = branches.map(item => ({ id: item.idBranch, name: item.branch })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

    const submit = () => save(() => {
        const { hasHeadquarter, ...data } = values
        return callApi(branch ? 'PUT' : 'POST', branch ? `updateBranch/${branch.idBranch}` : 'addBranch', token, { ...data, headquarter: hasHeadquarter ? values.headquarter : null })
    })
    const remove = () => save(() => callApi('PUT', `inactivateBranch/${branch.idBranch}`, token, { deletionDate: new Date().toLocaleDateString('pt-BR') }))

    return (
        <>
            <FormPage icon="home" title={branch ? `Editar filial ${branch.branch}` : 'Nova filial'} subtitle={branch && `Código ${branch.uniqueIdentifier}`} back={{ name: 'Filiais', href: '/branch' }}
                actions={branch && branch.idBranch !== 1 && permission.includes(9) && (<DeleteButton name={`a filial ${branch.branch}`} onConfirm={remove}></DeleteButton>)}
                side={summary && (<Summary title="O que tem nela" rows={summary}></Summary>)} isDirty={isDirty} isSaving={isSaving} onSubmit={submit}>
                <FormBlock icon="home" title="Filial" text="O código é o número que identifica a filial na empresa.">
                    <TextField label="Código da filial" required={true} onlyDigits={true} maxLength={10} value={values.uniqueIdentifier} onChange={uniqueIdentifier => change({ uniqueIdentifier })}></TextField>
                    <TextField label="Filial" required={true} maxLength={50} value={values.branch} onChange={name => change({ branch: name })}></TextField>
                </FormBlock>
                <FormBlock icon="report" title="Dados da empresa" text="CNPJ e razão social desta filial.">
                    <TextField label="CNPJ" hint="Só números" onlyDigits={true} maxLength={14} value={values.CNPJ} onChange={CNPJ => change({ CNPJ })}></TextField>
                    <TextField label="Razão social" maxLength={50} value={values.corporateName} onChange={corporateName => change({ corporateName })}></TextField>
                </FormBlock>
                <FormBlock icon="folder" title="Matriz" text="Filiais da mesma matriz podem ser conferidas juntas no aluguel.">
                    <div className="sm:col-span-2"><CheckField label="Vincular a uma matriz" checked={values.hasHeadquarter} onChange={hasHeadquarter => change({ hasHeadquarter })}></CheckField></div>
                    {values.hasHeadquarter && (<SelectField label="Matriz" required={true} options={options} value={values.headquarter} onChange={headquarter => change({ headquarter })}></SelectField>)}
                </FormBlock>
            </FormPage>
            <MessageModal result={result} onClose={closeResult}></MessageModal>
        </>
    )
}
