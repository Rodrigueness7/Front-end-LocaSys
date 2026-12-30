'use client'

import DeleteButton from "@/components/deleteButton"
import Dialog, { DialogActions } from "@/components/dialog"
import { TextField } from "@/components/formFields"
import { primaryButton, secondaryButton } from "@/components/listPage"
import MessageModal from "@/components/messageModal"
import useForm from "@/components/useForm"
import useSave from "@/components/useSave"
import callApi from "@/utils/callApi"

// type é a linha em edição: { id, Tipo }. Sem id, cadastra um novo
export default function TypeDialog({ type, token, onClose, onSaved }) {
    const isNew = type.id === undefined
    const { result, isSaving, save, closeResult } = useSave(onSaved)
    const { values, change } = useForm({ typeEquipment: type['Tipo'] ?? '' })

    const submit = (e) => {
        e.preventDefault()
        save(() => callApi(isNew ? 'POST' : 'PUT', isNew ? 'addTypeEquipment' : `updateTypeEquipment/${type.id}`, token, values))
    }
    const remove = () => save(() => callApi('DELETE', `deleteTypeEquipment/${type.id}`, token))

    return (
        <>
            <Dialog title={isNew ? 'Novo tipo de equipamento' : `Editar tipo ${type['Tipo']}`} onClose={onClose}>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <TextField label="Tipo de equipamento" required={true} autoFocus={true} maxLength={80} value={values.typeEquipment} onChange={typeEquipment => change({ typeEquipment })}></TextField>
                    <DialogActions>
                        {!isNew && (<div className="mr-auto"><DeleteButton name={`o tipo ${type['Tipo']}`} onConfirm={remove}></DeleteButton></div>)}
                        <button type="button" onClick={onClose} className={secondaryButton}>Cancelar</button>
                        <button type="submit" disabled={isSaving} className={`${primaryButton} disabled:opacity-60`}>{isSaving ? 'Salvando...' : 'Salvar'}</button>
                    </DialogActions>
                </form>
            </Dialog>
            <MessageModal result={result} onClose={closeResult}></MessageModal>
        </>
    )
}
