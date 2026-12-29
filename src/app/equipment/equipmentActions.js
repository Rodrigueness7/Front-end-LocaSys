'use client'

import Dialog, { DialogActions } from "@/components/dialog"
import { SelectField, TextField } from "@/components/formFields"
import { ActionButton, primaryButton, secondaryButton } from "@/components/listPage"
import ReplacementInfo from "@/components/replacementInfo"
import callApi from "@/utils/callApi"
import fetchData from "@/utils/fetchData"
import findReplacement from "@/utils/replacement"
import swapEquipments from "@/utils/swapEquipments"
import { useState } from "react"

const RESERVE = 4, RETURNED = 5
const day = (date) => date.slice(0, 10)

// Botão que abre uma janela com um formulário. A janela fecha ao enviar, e o resultado aparece na mensagem da tela
function ActionDialog({ icon, label, title, canSubmit = true, onSubmit, children }) {
    const [isOpen, setIsOpen] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!canSubmit) return
        setIsOpen(false)
        onSubmit()
    }

    return (
        <>
            <ActionButton icon={icon} onClick={() => setIsOpen(true)}>{label}</ActionButton>
            {isOpen && (
                <Dialog title={title} onClose={() => setIsOpen(false)}>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {children}
                        <DialogActions>
                            <button type="button" onClick={() => setIsOpen(false)} className={secondaryButton}>Cancelar</button>
                            <button type="submit" disabled={!canSubmit} className={`${primaryButton} disabled:bg-slate-300 disabled:text-slate-600`}>{label}</button>
                        </DialogActions>
                    </form>
                </Dialog>
            )}
        </>
    )
}

// O histórico é gravado depois da mudança. Se só ele falhar, a tela avisa e fecha, porque a mudança já valeu
const saveHistory = async (records, saved, token) => {
    for (const record of records) {
        const { error } = await callApi('POST', 'addEquipmentHistory', token, record)
        if (error) return { error: `Gravado, mas o histórico não foi: ${error}`, isSaved: true }
    }
    return saved
}

const historyOf = (equipment, changes) => ({
    idEquipment: equipment.idEquipment,
    reason: null,
    idUser: null,
    idSector: null,
    idBranch: equipment['Branch'].idBranch,
    // Quem não pode ver valores não recebe esse campo, e a API usa o do equipamento
    value: equipment.value ?? 0,
    entryDate: day(equipment.entryDate),
    returnDate: null,
    ...changes
})

export function ReplaceButton({ equipment, equipments, token, save }) {
    const [code, setCode] = useState('')
    const { found, reason } = findReplacement(equipment, code, equipments)

    const replace = () => save(async () => {
        // Confere os dois antes de gravar, para não trocar só um deles
        for (const item of [equipment, found]) {
            const current = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findEquipmentId/${item.idEquipment}`, token)
            if (current.updatedAt !== item.updatedAt) {
                return { error: current.errorMessage ?? `O equipamento ${item.codProd ?? item.equipment} foi alterado depois que você abriu a tela. Recarregue a página e tente de novo` }
            }
        }

        const { updates, histories } = swapEquipments(equipment, found)
        // Em sequência, começando pelo equipamento aberto: se a primeira atualização falhar, a segunda não é feita
        for (const item of updates) {
            const { error } = await callApi('PUT', `updateEquipment/${item.idEquipment}`, token, item)
            if (error) return { error }
        }
        return saveHistory(histories, { success: 'Equipamentos substituídos com sucesso' }, token)
    })

    return (
        <ActionDialog icon="swap" label="Substituir" title={`Substituir ${equipment.codProd ?? equipment.equipment}`} canSubmit={found !== undefined && !reason} onSubmit={replace}>
            <TextField label="Código do equipamento substituto" name="replaceEquipment" autoFocus={true} onlyDigits={true} maxLength={10} value={code} onChange={setCode}></TextField>
            <ReplacementInfo found={found} reason={reason}></ReplacementInfo>
        </ActionDialog>
    )
}

export function ReturnButton({ equipment, token, save }) {
    const [returnDate, setReturnDate] = useState('')
    const [reason, setReason] = useState('')

    const giveBack = () => save(async () => {
        const saved = await callApi('PUT', `returnEquipment/${equipment.idEquipment}`, token, { returnDate, idSituation: RETURNED, updatedAt: equipment.updatedAt })
        if (saved.error) return saved
        // O histórico da devolução guarda quem estava com ele
        return saveHistory([historyOf(equipment, { reason, returnDate, idUser: equipment['User']?.idUser ?? null, idSector: equipment['Sector']?.idSector ?? null })], saved, token)
    })

    return (
        <ActionDialog icon="back" label="Devolver" title={`Devolver ${equipment.codProd ?? equipment.equipment}`} onSubmit={giveBack}>
            <TextField label="Data da devolução" type="date" required={true} value={returnDate} onChange={setReturnDate}></TextField>
            <label className="block">
                <span className="block mb-1.5 text-sm font-semibold text-slate-700">Motivo</span>
                <textarea name="reason" rows={4} maxLength={250} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full p-3 bg-white border border-slate-300 rounded-[10px] text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
            </label>
        </ActionDialog>
    )
}

export function ReactivateButton({ equipment, branches, token, save }) {
    const [entryDate, setEntryDate] = useState(day(equipment.entryDate))
    const [idBranch, setIdBranch] = useState(equipment['Branch'].idBranch)

    const reactivate = () => save(async () => {
        const saved = await callApi('PUT', `reactivateEquipment/${equipment.idEquipment}`, token, { returnDate: null, entryDate, idBranch, idSituation: RESERVE, updatedAt: equipment.updatedAt })
        if (saved.error) return saved
        return saveHistory([historyOf(equipment, { reason: 'Equipamento Reativado', idBranch, entryDate })], saved, token)
    })

    return (
        <ActionDialog icon="back" label="Reativar" title={`Reativar ${equipment.codProd ?? equipment.equipment}`} onSubmit={reactivate}>
            <TextField label="Data da reativação" type="date" required={true} value={entryDate} onChange={setEntryDate}></TextField>
            <SelectField label="Filial" required={true} options={branches} value={idBranch} onChange={setIdBranch}></SelectField>
        </ActionDialog>
    )
}
