'use client'

import { useState } from "react"

// Guarda o resultado de salvar, para mostrar na mensagem. onDone é chamado depois que a pessoa fecha a de sucesso.
// isSaved é para quando gravou, mas algo depois disso falhou: a tela também precisa fechar
export default function useSave(onDone) {
    const [result, setResult] = useState(null)
    const [isSaving, setIsSaving] = useState(false)

    const save = async (action) => {
        if (isSaving) return

        setIsSaving(true)
        try {
            setResult(await action())
        } catch {
            setResult({ error: 'Não foi possível falar com o servidor. Tente de novo' })
        }
        setIsSaving(false)
    }

    const closeResult = () => {
        const isDone = result.success || result.isSaved
        setResult(null)
        if (isDone) onDone()
    }

    return { result, isSaving, save, closeResult }
}
