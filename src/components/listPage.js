import InputForm from "@/components/InputForm"
import InputSelect from "@/components/InputSelect"

const button = 'inline-flex items-center h-11 px-4 rounded-lg text-[15px] font-semibold'
export const primaryButton = `${button} bg-indigo-600 text-white hover:bg-indigo-700`
export const secondaryButton = `${button} bg-white border border-slate-300 text-slate-700 hover:bg-slate-50`

const labelClass = 'block text-sm font-medium text-slate-700'
const inputClass = 'mt-1.5 block h-11 px-3 bg-white border border-slate-400 rounded-lg text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500'

// Tela de lista: título à esquerda e botões à direita
export function ListPage({ title, actions, children }) {
    return (
        <main className="flex-1 min-w-0 min-h-screen px-6 py-8 bg-slate-50 text-slate-900">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                <h1 className="text-2xl font-bold">{title}</h1>
                <div className="flex flex-wrap gap-2.5">{actions}</div>
            </div>
            {children}
        </main>
    )
}

// Cartão branco com os filtros em cima e a tabela embaixo
export function Card({ children }) {
    return <section className="min-w-0 bg-white border border-slate-200 rounded-xl shadow-sm">{children}</section>
}

export function Filters({ onSubmit, children }) {
    return (
        <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3 p-4 border-b border-slate-200">
            {children}
            <button type="submit" className={primaryButton}>Buscar</button>
        </form>
    )
}

export const FilterInput = ({ type = 'text', width = type === 'date' ? 'w-40' : 'w-32', ...props }) => (
    <InputForm classNameLabe={labelClass} classNameInput={`${inputClass} ${width}`} type={type} {...props}></InputForm>
)

export const FilterSelect = ({ required = false, ...props }) => (
    <InputSelect classNameLabel={labelClass} classNameInput={`${inputClass} min-w-[125px] max-w-[220px]`} required={required} {...props}></InputSelect>
)
