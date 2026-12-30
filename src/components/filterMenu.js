'use client'

import Popover from "@/components/popover"
import { useState } from "react"

const OPTIONS_TO_SEARCH = 8

function Options({ name, options, selected, onChange }) {
    const [text, setText] = useState('')
    const visible = options.filter(option => option.toLowerCase().includes(text.trim().toLowerCase()))
    const toggle = (option) => onChange(selected.includes(option) ? selected.filter(item => item !== option) : [...selected, option])

    return (
        <>
            {options.length > OPTIONS_TO_SEARCH && (
                <div className="p-2 border-b border-slate-200">
                    <input type="text" autoFocus aria-label={`Procurar em ${name}`} placeholder="Procurar" value={text} onChange={(e) => setText(e.target.value)} className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"></input>
                </div>
            )}
            <div className="max-h-64 overflow-y-auto py-1.5">
                {visible.map(option => (
                    <label key={option} className="flex items-center gap-3 px-4 py-2 text-[15px] text-slate-800 cursor-pointer hover:bg-slate-50">
                        <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} className="shrink-0 w-[18px] h-[18px] accent-indigo-600"></input>
                        {option}
                    </label>
                ))}
                {visible.length === 0 && (<p className="px-4 py-3 text-sm text-slate-600">Nenhuma opção.</p>)}
            </div>
        </>
    )
}

export default function FilterMenu({ name, options, selected, onChange }) {
    const label = selected.length === 0 ? name : `${name}: ${selected.length === 1 ? selected[0] : selected.length}`

    return (
        <Popover label={label} isActive={selected.length > 0}>
            <Options name={name} options={options} selected={selected} onChange={onChange}></Options>
        </Popover>
    )
}
