import FilterMenu from "@/components/filterMenu"
import Icon from "@/components/icon"

// Busca, menus de filtro e as etiquetas do que está filtrado.
// children são filtros próprios da tela, e extraChips as etiquetas deles: { label, onRemove }
export default function FilterBar({ filters, placeholder, total = filters.rows.length, extraChips = [], onClear, children }) {
    const { text, setText, menus, clear } = filters
    const chips = [
        ...menus.flatMap(({ name, selected, onChange }) => selected.map(value => ({
            key: name + value, label: value, onRemove: () => onChange(selected.filter(item => item !== value))
        }))),
        ...extraChips.map(chip => ({ key: chip.label, ...chip }))
    ]

    const handleClear = () => {
        clear()
        onClear?.()
    }

    return (
        <>
            <div className="shrink-0 flex flex-wrap items-center gap-3 px-4 py-4 border-b border-tint-border">
                <label className="relative flex-1 min-w-[16rem]">
                    <Icon name="search" className="absolute left-3.5 top-3 w-5 h-5 text-slate-500"></Icon>
                    <input type="search" name="search" autoComplete="off" aria-label={placeholder} placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} className="w-full h-11 pl-11 pr-3 bg-white border border-slate-300 rounded-[10px] text-[15px] text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"></input>
                </label>
                {menus.map(menu => <FilterMenu key={menu.name} {...menu}></FilterMenu>)}
                {children}
            </div>
            {(chips.length > 0 || text.trim() !== '') && (
                <div className="shrink-0 flex flex-wrap items-center gap-2.5 max-h-28 overflow-y-auto px-4 py-2.5 border-b border-tint-border text-sm">
                    <strong>{`${total} ${total === 1 ? 'encontrado' : 'encontrados'}`}</strong>
                    {chips.map(({ key, label, onRemove }) => (
                        <button key={key} type="button" title={`Tirar o filtro ${label}`} onClick={onRemove} className="h-8 px-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 text-indigo-800 font-semibold hover:bg-indigo-100">{label}<Icon name="close" className="w-3.5 h-3.5"></Icon></button>
                    ))}
                    <button type="button" onClick={handleClear} className="h-8 px-1 font-semibold text-indigo-700 hover:underline">Limpar filtros</button>
                </div>
            )}
        </>
    )
}
