'use client'

import { useState } from "react"

// Valores de um formulário e se algum foi alterado
export default function useForm(initial) {
    const [start] = useState(initial)
    const [values, setValues] = useState(initial)
    const change = (changes) => setValues(prev => ({ ...prev, ...changes }))

    return { values, change, isDirty: JSON.stringify(values) !== JSON.stringify(start) }
}
