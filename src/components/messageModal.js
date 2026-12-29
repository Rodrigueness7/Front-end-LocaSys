'use client'

import Icon from "@/components/icon"

// result é { success } ou { error }. Sem ele, a mensagem fica fechada
export default function MessageModal({ result, onClose }) {
    if (!result) return null

    return (
        <div role="alertdialog" aria-modal="true" className="fixed inset-0 z-50 p-4 flex items-center justify-center bg-slate-900/50">
            <div className="w-80 p-6 bg-white rounded-2xl shadow-lg text-center">
                <span className={`mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center ${result.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}><Icon name={result.error ? 'close' : 'check'} className="w-8 h-8"></Icon></span>
                <p className="text-slate-800">{result.error || result.success}</p>
                <button type="button" autoFocus onClick={onClose} className="mt-6 h-11 px-6 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700">Fechar</button>
            </div>
        </div>
    )
}
