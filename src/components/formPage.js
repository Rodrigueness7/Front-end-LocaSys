import Icon from "@/components/icon"
import { primaryButton, secondaryButton } from "@/components/listPage"
import Link from "next/link"

// Tela de criar e editar: título em cima, blocos no meio, coluna de resumo (side) à direita e Salvar sempre à vista embaixo.
// back é a lista para onde Cancelar volta: { name, href }. Sem onSubmit, a tela é só para consulta
export default function FormPage({ icon, title, subtitle, back, actions, side, isDirty, isSaving, onSubmit, children }) {
    const handleSubmit = (e) => {
        e.preventDefault()
        onSubmit?.()
    }

    return (
        <main className="flex-1 min-w-0 h-screen flex flex-col bg-tint-page text-slate-900">
            <div className="shrink-0 px-6 pt-5 pb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div className="min-w-0 flex items-center gap-4">
                    <span className="shrink-0 w-14 h-14 flex items-center justify-center rounded-xl bg-tint-head text-indigo-700"><Icon name={icon} className="w-7 h-7"></Icon></span>
                    <div className="min-w-0">
                        <Link href={back.href} className="text-sm font-semibold text-indigo-700 hover:underline">← {back.name}</Link>
                        <h1 className="text-2xl font-bold break-words">{title}</h1>
                        {subtitle && (<p className="mt-0.5 text-sm text-slate-600">{subtitle}</p>)}
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
                <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-5">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 min-w-0 flex flex-col gap-4">{children}</div>
                        {side && (<aside className="lg:w-[280px] shrink-0 px-5 py-4 bg-white border border-tint-border rounded-xl shadow-sm">{side}</aside>)}
                    </div>
                </div>
                {onSubmit && (
                    <div className="shrink-0 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-white border-t border-tint-border">
                        <span className="text-sm text-slate-600">{isDirty ? 'Alterações ainda não salvas' : 'Campos com * são obrigatórios'}</span>
                        <div className="flex gap-2.5">
                            <Link href={back.href} className={secondaryButton}>Cancelar</Link>
                            <button type="submit" disabled={isSaving} className={`${primaryButton} disabled:opacity-60`}>{isSaving ? 'Salvando...' : 'Salvar'}</button>
                        </div>
                    </div>
                )}
            </form>
        </main>
    )
}

const columnClass = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 xl:grid-cols-3' }

// Um assunto do cadastro, com a explicação à esquerda e os campos à direita
export function FormBlock({ icon, title, text, columns = 2, children }) {
    return (
        <section className="p-5 grid gap-x-6 gap-y-4 md:grid-cols-[190px_minmax(0,1fr)] bg-white border border-tint-border rounded-xl shadow-sm">
            <div>
                <span className="mb-2.5 w-9 h-9 flex items-center justify-center rounded-[10px] bg-tint-head text-indigo-700"><Icon name={icon} className="w-5 h-5"></Icon></span>
                <h2 className="font-bold">{title}</h2>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
            <div className={`grid content-start gap-4 ${columnClass[columns]}`}>{children}</div>
        </section>
    )
}

// Linhas de nome e valor da coluna de resumo. Valor vazio não aparece, porque a pessoa pode não ter permissão
export function Summary({ title, rows }) {
    return (
        <>
            <h2 className="mb-2 font-bold">{title}</h2>
            <dl>
                {rows.filter(([, value]) => value !== '' && value != null).map(([name, value]) => (
                    <div key={name} className="py-2 flex justify-between gap-4 border-t border-slate-100 text-sm"><dt className="text-slate-600">{name}</dt><dd className="min-w-0 font-semibold text-right break-words">{value}</dd></div>
                ))}
            </dl>
        </>
    )
}
