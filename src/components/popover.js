'use client'

import Icon from "@/components/icon"
import { useEffect, useRef, useState } from "react"

// Botão que abre uma janelinha logo abaixo. Fecha ao clicar fora ou com Esc
export default function Popover({ label, icon, isActive, children }) {
    const [isOpen, setIsOpen] = useState(false)
    const area = useRef(null)

    useEffect(() => {
        if (!isOpen) return

        const closeOutside = (e) => { if (!area.current.contains(e.target)) setIsOpen(false) }
        const closeWithEsc = (e) => { if (e.key === 'Escape') setIsOpen(false) }
        document.addEventListener('mousedown', closeOutside)
        document.addEventListener('keydown', closeWithEsc)
        return () => {
            document.removeEventListener('mousedown', closeOutside)
            document.removeEventListener('keydown', closeWithEsc)
        }
    }, [isOpen])

    return (
        <div ref={area} className="relative">
            <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className={`h-11 px-3.5 inline-flex items-center gap-2 rounded-[10px] border text-[15px] font-semibold whitespace-nowrap ${isActive ? 'bg-indigo-50 border-indigo-600 text-indigo-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
                {icon && (<Icon name={icon} className="w-[18px] h-[18px]"></Icon>)}
                <span className="max-w-[14rem] truncate">{label}</span>
                <Icon name="down" className="w-4 h-4"></Icon>
            </button>
            {isOpen && (<div className="absolute right-0 z-30 mt-1.5 w-64 bg-white border border-tint-border rounded-xl shadow-lg">{children}</div>)}
        </div>
    )
}
