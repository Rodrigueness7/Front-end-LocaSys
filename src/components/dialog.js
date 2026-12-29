'use client'

import Icon from "@/components/icon"
import { useEffect, useRef } from "react"

// Janelas abertas, para o Esc fechar só a que está na frente
const opened = []

export default function Dialog({ title, onClose, children }) {
    const close = useRef(onClose)
    close.current = onClose

    useEffect(() => {
        const id = {}
        opened.push(id)
        const closeWithEsc = (e) => { if (e.key === 'Escape' && opened.at(-1) === id) close.current() }
        document.addEventListener('keydown', closeWithEsc)
        return () => {
            opened.splice(opened.indexOf(id), 1)
            document.removeEventListener('keydown', closeWithEsc)
        }
    }, [])

    return (
        <div className="fixed inset-0 z-40 p-4 flex items-center justify-center bg-slate-900/50">
            <div role="dialog" aria-modal="true" aria-label={title} className="w-[460px] max-w-full max-h-full overflow-y-auto p-6 bg-white rounded-xl shadow-lg text-slate-900">
                <div className="mb-4 flex items-start justify-between gap-4">
                    <h2 className="text-xl font-bold">{title}</h2>
                    <button type="button" aria-label="Fechar" onClick={onClose} className="-mr-2 -mt-1 w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"><Icon name="close" className="w-5 h-5"></Icon></button>
                </div>
                {children}
            </div>
        </div>
    )
}

// Botões do fim de uma janela
export const DialogActions = ({ children }) => <div className="mt-6 flex flex-wrap justify-end gap-2.5">{children}</div>
