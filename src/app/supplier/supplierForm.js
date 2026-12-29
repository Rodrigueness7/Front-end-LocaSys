'use client'

import DeleteButton from "@/components/deleteButton"
import { TextField } from "@/components/formFields"
import FormPage, { FormBlock, Summary } from "@/components/formPage"
import MessageModal from "@/components/messageModal"
import useForm from "@/components/useForm"
import useSave from "@/components/useSave"
import callApi from "@/utils/callApi"
import { useRouter } from "next/navigation"

const fields = ['supplier', 'CNPJ', 'contact', 'telephone', 'email', 'address', 'zipCode', 'city', 'state']

// supplier é o fornecedor em edição. Sem ele, a tela cadastra um novo
export default function SupplierForm({ supplier, summary, token }) {
    const router = useRouter()
    const { result, isSaving, save, closeResult } = useSave(() => router.push('/supplier'))
    const { values, change, isDirty } = useForm(Object.fromEntries(fields.map(field => [field, supplier?.[field] ?? ''])))
    const bind = (field) => ({ value: values[field], onChange: (value) => change({ [field]: value }) })

    const submit = () => save(() => callApi(supplier ? 'PUT' : 'POST', supplier ? `updateSupplier/${supplier.idSupplier}` : 'addSupplier', token, values))
    const remove = () => save(() => callApi('PUT', `inactivateSupplier/${supplier.idSupplier}`, token, { deletionDate: new Date().toLocaleDateString('pt-BR') }))

    return (
        <>
            <FormPage icon="truck" title={supplier ? `Editar fornecedor ${supplier.supplier}` : 'Novo fornecedor'} back={{ name: 'Fornecedores', href: '/supplier' }}
                actions={supplier && (<DeleteButton name={`o fornecedor ${supplier.supplier}`} onConfirm={remove}></DeleteButton>)}
                side={summary && (<Summary title="Equipamentos dele" rows={summary}></Summary>)} isDirty={isDirty} isSaving={isSaving} onSubmit={submit}>
                <FormBlock icon="truck" title="Fornecedor" text="Nome e CNPJ.">
                    <TextField label="Fornecedor" required={true} maxLength={80} {...bind('supplier')}></TextField>
                    <TextField label="CNPJ" required={true} hint="Só números" onlyDigits={true} maxLength={14} {...bind('CNPJ')}></TextField>
                </FormBlock>
                <FormBlock icon="person" title="Contato" text="Com quem falar quando precisar." columns={3}>
                    <TextField label="Contato" maxLength={45} {...bind('contact')}></TextField>
                    <TextField label="Telefone" hint="Só números, com DDD" onlyDigits={true} maxLength={11} {...bind('telephone')}></TextField>
                    <TextField label="Email" type="email" maxLength={80} {...bind('email')}></TextField>
                </FormBlock>
                <FormBlock icon="place" title="Endereço" text="Onde fica.">
                    <TextField label="Endereço" maxLength={80} {...bind('address')}></TextField>
                    <TextField label="CEP" required={true} hint="Só números" onlyDigits={true} maxLength={8} {...bind('zipCode')}></TextField>
                    <TextField label="Cidade" required={true} maxLength={20} {...bind('city')}></TextField>
                    <TextField label="Estado" required={true} maxLength={20} {...bind('state')}></TextField>
                </FormBlock>
            </FormPage>
            <MessageModal result={result} onClose={closeResult}></MessageModal>
        </>
    )
}
