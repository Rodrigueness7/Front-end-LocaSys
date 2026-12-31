import Icon from "@/components/icon"

// Escolha única com cara de botão, para trocar o mês ou a filial. options: [{ value, label }]
export default function PickList({ label, icon, options, value, onChange }) {
    return (
        <label className="relative inline-flex items-center">
            <span className="sr-only">{label}</span>
            {icon && (<Icon name={icon} className="pointer-events-none absolute left-3.5 w-[18px] h-[18px] text-slate-700"></Icon>)}
            <select value={value} onChange={(e) => onChange(e.target.value)} className={`h-11 ${icon ? 'pl-10' : 'pl-3.5'} pr-10 max-w-[16rem] truncate appearance-none bg-white border border-slate-300 rounded-[10px] text-[15px] font-semibold text-slate-700 cursor-pointer hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500`}>
                {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
            <Icon name="down" className="pointer-events-none absolute right-3.5 w-4 h-4 text-slate-700"></Icon>
        </label>
    )
}

export const branchOptions = (names) => [{ value: '', label: 'Todas as filiais' }, ...names.map(name => ({ value: name, label: name }))]
