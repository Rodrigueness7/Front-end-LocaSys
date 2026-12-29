'use client'

import { visibleTabs } from "@/components/menuItems"
import usePermission from "@/components/usePermission"
import Link from "next/link"
import { usePathname } from "next/navigation"

// Abas das telas que ficam no mesmo item do menu. Com uma só permitida, não há o que escolher
export default function Tabs() {
    const tabs = visibleTabs(usePermission(), usePathname())
    if (tabs.length < 2) return null

    return (
        <nav aria-label="Abas" className="mb-4 flex flex-wrap gap-1 border-b border-slate-300">
            {tabs.map(({ name, href, isActive }) => (
                <Link key={href} href={href} aria-current={isActive ? 'page' : undefined} className={`px-4 py-2.5 -mb-px border-b-[3px] text-[15px] font-semibold ${isActive ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>{name}</Link>
            ))}
        </nav>
    )
}
