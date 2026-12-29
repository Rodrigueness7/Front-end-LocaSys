'use client'

import FormModal from "@/components/formModal"
import InputForm from "@/components/InputForm"
import InputSelect from "@/components/InputSelect"
import MessageModal from "@/components/messageModal"
import addData from "@/utils/addData"
import { periodLabel } from "@/utils/importedPeriods"
import SortItem from "@/utils/sortItem"
import { useState } from "react"
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa"

const api = `http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001`
const labelClass = "block text-sm font-medium text-gray-700"
const inputClass = "mt-2 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-black"
const emptyForm = { cell1: '', cell2: '', initPeriod: '', finishPeriod: '' }

// Importa e exclui as planilhas da K&M
export default function RentalFile({ token, branch, periods, onChange }) {
    const listBranch = SortItem(branch, 'branch').map(item => item.branch)
    const [open, setOpen] = useState(null)
    const [form, setForm] = useState(emptyForm)
    const [branchSelected, setBranchSelected] = useState(listBranch[0] ?? '')
    const [file, setFile] = useState(null)
    const [fileInputKey, setFileInputKey] = useState(0)
    const [periodKey, setPeriodKey] = useState('')
    const [sending, setSending] = useState(false)
    const [result, setResult] = useState(null)

    const changeForm = (e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
    }

    const closeMessage = () => {
        if (result.success) setOpen(null)
        setResult(null)
    }

    // Um novo key recria o campo de arquivo vazio, para a próxima importação não reaproveitar o anterior
    const clearFile = () => {
        setFile(null)
        setFileInputKey(prev => prev + 1)
    }

    // Envia o arquivo e devolve o erro, se houver
    const uploadFile = async () => {
        const formData = new FormData()
        formData.append('file', file)

        try {
            const response = await fetch(`${api}/uploadFile`, { method: 'POST', headers: { 'Authorization': token }, body: formData })
            const body = await response.json()
            return response.ok ? null : body.errorMessage ?? body.message ?? 'Não foi possível enviar o arquivo'
        } catch {
            return 'Não foi possível enviar o arquivo. Se ele foi alterado depois de escolhido, selecione-o de novo'
        }
    }

    // Mostra o resultado e, se deu certo, atualiza os dados da tela. O botão fica travado para não enviar duas vezes
    const send = async (e, action) => {
        e.preventDefault()
        setSending(true)
        let answer
        try {
            answer = await action()
        } catch {
            answer = { error: 'Não foi possível falar com o servidor. Tente de novo' }
        }
        setSending(false)
        setResult(answer)
        if (answer.success) onChange()
    }

    const importFile = async () => {
        const uploadError = await uploadFile()
        clearFile()
        if (uploadError) return { error: uploadError }

        const { idBranch } = branch.find(item => item.branch === branchSelected)
        let answer
        await addData(`${api}/addEquipmentRental`, { ...form, idBranch }, token, (value) => { answer = value })
        if (answer.success) setForm(emptyForm)
        return answer
    }

    const deletePeriod = async () => {
        const { idBranch, initPeriod, finishPeriod } = periods.find(item => item.key === periodKey)
        const response = await fetch(`${api}/deleteAllEquipmentRental`, {
            method: 'DELETE',
            headers: { 'content-type': 'application/json', 'Authorization': token },
            body: JSON.stringify({ idBranch, initPeriod, finishPeriod })
        })
        const body = await response.json()
        if (!body.successMessage) return { error: body.errorMessage ?? body.message }

        setPeriodKey('')
        return { success: body.successMessage }
    }

    const field = (label, name, type, placeholder) => (
        <InputForm classNameLabe={labelClass} classNameInput={inputClass} div={'mb-4'} label={label} name={name} type={type} value={form[name]} onchange={changeForm} required={true} placeholder={placeholder}></InputForm>
    )

    return (
        <>
            <button type="button" onClick={() => setOpen('import')} className="p-2 bg-indigo-500 rounded-lg text-white">Importar planilha</button>
            <button type="button" onClick={() => setOpen('delete')} className="p-2 bg-white border border-red-600 rounded-lg text-red-700">Excluir planilha</button>

            {open === 'import' && (
                <FormModal setShow={() => setOpen(null)}>
                    <h2 className="text-lg text-black font-bold mb-4">Importar planilha da K&M</h2>
                    <form onSubmit={(e) => send(e, importFile)}>
                        <input key={fileInputKey} type="file" accept=".xlsx" required onChange={(e) => setFile(e.target.files[0])} className="text-black" />
                        <div className="mt-5 flex gap-3">
                            {field('Celula Inicial', 'cell1', 'text', 'D16')}
                            {field('Celula Final', 'cell2', 'text', 'AS243')}
                            {field('Período Inicial', 'initPeriod', 'date')}
                            {field('Período Final', 'finishPeriod', 'date')}
                            <InputSelect classNameLabel={labelClass} classNameInput={inputClass} div={'mb-4'} label={'Filial'} name={'importBranch'} datas={listBranch} value={branchSelected} onchange={(e) => setBranchSelected(e.target.value)}></InputSelect>
                        </div>
                        <button type="submit" disabled={sending} className="w-full mt-4 bg-blue-500 disabled:bg-gray-400 text-white px-4 py-2 rounded">{sending ? 'Enviando...' : 'Enviar'}</button>
                    </form>
                </FormModal>
            )}

            {open === 'delete' && (
                <FormModal setShow={() => setOpen(null)}>
                    <h2 className="text-lg text-black font-bold mb-4">Excluir planilha da K&M</h2>
                    <form onSubmit={(e) => send(e, deletePeriod)}>
                        <label className={labelClass} htmlFor="deletePeriod">Planilha</label>
                        <select id="deletePeriod" value={periodKey} onChange={(e) => setPeriodKey(e.target.value)} required className={inputClass}>
                            <option value="">Escolha a planilha</option>
                            {periods.map(item => (<option key={item.key} value={item.key}>{`${item.branch}: ${periodLabel(item)} (${item.total} linhas)`}</option>))}
                        </select>
                        <p className="mt-3 text-sm text-gray-700">Todas as linhas dessa planilha serão apagadas do sistema.</p>
                        <button type="submit" disabled={sending} className="w-full mt-4 bg-red-600 disabled:bg-gray-400 text-white px-4 py-2 rounded">{sending ? 'Excluindo...' : 'Excluir'}</button>
                    </form>
                </FormModal>
            )}

            <MessageModal isOpen={result !== null} onClose={closeMessage} message={result?.error ?? result?.success} icone={
                result?.error ? (<FaTimesCircle className="text-red-500 w-24 h-24 mx-auto mb-4 rounded-full" />) : (
                    <FaCheckCircle className="text-green-500 w-24 h-24 mx-auto mb-4 rounded-full" />
                )
            }></MessageModal>
        </>
    )
}
