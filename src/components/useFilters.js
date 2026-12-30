'use client'

import { filterRows, optionsOf } from "@/utils/filterRows"
import { useMemo, useState } from "react"

// Filtros de uma lista. searchFields são os campos da busca, e menuFields os que têm um menu de opções
export default function useFilters(data, { searchFields, menuFields = [], initial = {} }) {
    const [text, setText] = useState('')
    const [selected, setSelected] = useState(initial)
    const rows = useMemo(() => filterRows(data, { text, fields: searchFields, selected }), [data, text, searchFields, selected])

    const menus = menuFields.map(({ field, name = field, options }) => ({
        name,
        options: options ?? optionsOf(data, selected, field),
        selected: selected[field] ?? [],
        onChange: (values) => setSelected(prev => ({ ...prev, [field]: values }))
    }))

    const clear = () => {
        setText('')
        setSelected({})
    }

    return { rows, text, setText, selected, setSelected, menus, clear }
}
