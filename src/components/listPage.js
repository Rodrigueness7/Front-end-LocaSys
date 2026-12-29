import Icon from "@/components/icon"
import InputForm from "@/components/InputForm"
import InputSelect from "@/components/InputSelect"
import Tabs from "@/components/tabs"
import Link from "next/link"

const button = 'inline-flex items-center gap-2 h-11 px-4 rounded-lg text-[15px] font-semibold'
export const primaryButton = `${button} bg-indigo-600 text-white hover:bg-indigo-700`
export const dangerButton = `${button} bg-red-700 text-white hover:bg-red-800`
export const secondaryButton = `${button} bg-white border border-slate-300 text-slate-700 hover:bg-slate-50`

const iconClass = 'w-[18px] h-[18px]'

export const ActionButton = ({ icon, primary, danger, className = '', children, ...props }) => (
    <button type="button" className={`${primary ? primaryButton : secondaryButton} ${danger ? '!text-red-700 !border-red-300 hover:!bg-red-50' : ''} ${className}`} {...props}><Icon name={icon} className={iconClass}></Icon>{children}</button>
)

export const NewLink = ({ href, children }) => <Link href={href} className={primaryButton}><Icon name="plus" className={iconClass}></Icon>{children}</Link>

const labelClass = 'block text-sm font-medium text-slate-700'
const inputClass = 'mt-1.5 block h-11 px-3 bg-white border border-slate-300 rounded-[10px] text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500'

// Tela de lista: título à esquerda e botões à direita. Ocupa a altura da janela, e quem rola é a tabela.
// Se a janela for baixa demais, a tela também rola
export function ListPage({ title, actions, children }) {
    return (
        <main className="flex-1 min-w-0 h-screen flex flex-col [&>*]:shrink-0 [&>section:last-child]:shrink px-6 py-6 bg-tint-page text-slate-900 overflow-y-auto">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                <h1 className="text-2xl font-bold">{title}</h1>
                <div className="flex flex-wrap gap-2.5">{actions}</div>
            </div>
            <Tabs></Tabs>
            {children}
        </main>
    )
}

// Cartão branco com os filtros em cima e a tabela embaixo.
// Lista com mais de 5 linhas encolhe para caber na janela (até 28rem) e rola por dentro; lista curta mostra tudo
export function Card({ className = '', children }) {
    return <section className={`min-w-0 min-h-fit [&:has(tbody>tr:nth-child(6))]:min-h-[28rem] flex flex-col bg-white border border-tint-border rounded-xl shadow-sm ${className}`}>{children}</section>
}

export function Filters({ onSubmit, children }) {
    return (
        <form onSubmit={onSubmit} className="shrink-0 flex flex-wrap items-end gap-3 p-4 border-b border-tint-border">
            {children}
            <ActionButton type="submit" icon="search" primary={true}>Buscar</ActionButton>
        </form>
    )
}

export const FilterInput = ({ type = 'text', width = type === 'date' ? 'w-40' : 'w-32', ...props }) => (
    <InputForm classNameLabe={labelClass} classNameInput={`${inputClass} ${width}`} type={type} {...props}></InputForm>
)

export const FilterSelect = ({ required = false, ...props }) => (
    <InputSelect classNameLabel={labelClass} classNameInput={`${inputClass} min-w-[125px] max-w-[220px]`} required={required} {...props}></InputSelect>
)
