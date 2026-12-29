'use client'

import Dialog, { DialogActions } from "@/components/dialog"
import { ActionButton, dangerButton, secondaryButton } from "@/components/listPage"
import { useState } from "react"

// name completa a pergunta: "Tem certeza que deseja deletar o setor TI?"
export default function DeleteButton({ name, onConfirm }) {
    const [isOpen, setIsOpen] = useState(false)

    const confirm = () => {
        setIsOpen(false)
        onConfirm()
    }

    return (
        <>
            <ActionButton icon="trash" danger={true} onClick={() => setIsOpen(true)}>Deletar</ActionButton>
            {isOpen && (
                <Dialog title="Deletar" onClose={() => setIsOpen(false)}>
                    <p className="text-[15px]">{`Tem certeza que deseja deletar ${name}?`}</p>
                    <DialogActions>
                        <button type="button" autoFocus onClick={() => setIsOpen(false)} className={secondaryButton}>Cancelar</button>
                        <button type="button" onClick={confirm} className={dangerButton}>Sim, deletar</button>
                    </DialogActions>
                </Dialog>
            )}
        </>
    )
}
