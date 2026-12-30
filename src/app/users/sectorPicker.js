'use client'

import { useState } from "react"

const OPTIONS_TO_SEARCH = 12

export default function SectorPicker({ options, selected, onChange }) {
    const [text, setText] = useState('')
    const visible = options.filter(item => item.name.toLowerCase().includes(text.trim().toLowerCase()))
    const toggle = (id) => onChange(selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id])

    return (
        <div>
            {options.length > OPTIONS_TO_SEARCH && (
                <input type="text" aria-label="Procurar setor" placeholder="Procurar setor" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }} className="mb-3 w-full max-w-sm h-11 px-3 bg-white border border-slate-300 rounded-[10px] text-[15px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"></input>
            )}
            <div className="max-h-52 overflow-y-auto p-0.5 flex flex-wrap gap-2">
                {visible.map(({ id, name }) => {
                    const isSelected = selected.includes(id)
                    return <button key={id} type="button" aria-pressed={isSelected} onClick={() => toggle(id)} className={`h-10 px-4 rounded-full border text-sm font-semibold ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-500'}`}>{name}{isSelected && ' ✓'}</button>
                })}
                {visible.length === 0 && (<p className="text-sm text-slate-600">Nenhum setor encontrado.</p>)}
            </div>
        </div>
    )
}
