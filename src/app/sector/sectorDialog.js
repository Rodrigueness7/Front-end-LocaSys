'use client'

import DeleteButton from "@/components/deleteButton"
import Dialog, { DialogActions } from "@/components/dialog"
import { SelectField, TextField } from "@/components/formFields"
import { primaryButton, secondaryButton } from "@/components/listPage"
import MessageModal from "@/components/messageModal"
import useForm from "@/components/useForm"
import useSave from "@/components/useSave"
import callApi from "@/utils/callApi"

// sector é a linha em edição: { id, Setor, idBranch }. Sem id, cadastra um novo
export default function SectorDialog({ sector, branches, token, onClose, onSaved }) {
    const isNew = sector.id === undefined
    const { result, isSaving, save, closeResult } = useSave(onSaved)
    const { values, change } = useForm({ sector: sector['Setor'] ?? '', idBranch: sector.idBranch ?? null })
    const options = branches.map(item => ({ id: item.idBranch, name: item.branch })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

    const submit = (e) => {
        e.preventDefault()
        save(() => callApi(isNew ? 'POST' : 'PUT', isNew ? 'addSector' : `updateSector/${sector.id}`, token, values))
    }
    const remove = () => save(() => callApi('PUT', `inactivateSector/${sector.id}`, token, { deletionDate: new Date().toLocaleDateString('pt-BR') }))

    return (
        <>
            <Dialog title={isNew ? 'Novo setor' : `Editar setor ${sector['Setor']}`} onClose={onClose}>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <SelectField label="Filial" required={true} options={options} value={values.idBranch} onChange={idBranch => change({ idBranch })}></SelectField>
                    <TextField label="Setor" required={true} maxLength={80} value={values.sector} onChange={name => change({ sector: name })}></TextField>
                    <DialogActions>
                        {!isNew && sector.id !== 1 && (<div className="mr-auto"><DeleteButton name={`o setor ${sector['Setor']}`} onConfirm={remove}></DeleteButton></div>)}
                        <button type="button" onClick={onClose} className={secondaryButton}>Cancelar</button>
                        <button type="submit" disabled={isSaving} className={`${primaryButton} disabled:opacity-60`}>{isSaving ? 'Salvando...' : 'Salvar'}</button>
                    </DialogActions>
                </form>
            </Dialog>
            <MessageModal result={result} onClose={closeResult}></MessageModal>
        </>
    )
}
