import { ACTIONS, permissionKey, permissionRows } from "@/utils/permissionTable"

const head = 'px-4 py-3 text-left text-[13px] font-semibold text-tint-text whitespace-nowrap'
const box = 'block w-[18px] h-[18px] accent-indigo-600'

export default function PermissionTable({ items, allowed, onToggle }) {
    const isAllowed = (section, action) => allowed[permissionKey(section, action)]

    return (
        <section className="overflow-x-auto bg-white border border-tint-border rounded-xl shadow-sm">
            <table className="w-full text-[15px]">
                <thead className="bg-tint-head">
                    <tr>
                        <th scope="col" className={head}>O que pode acessar</th>
                        {ACTIONS.map(({ action, name }) => <th key={action} scope="col" className={head}>{name}</th>)}
                        <th scope="col" className={head}>Especial</th>
                    </tr>
                </thead>
                <tbody>
                    {permissionRows(items).map(({ section, name, actions, special }) => (
                        <tr key={section} className="h-11 border-t border-slate-100 hover:bg-slate-50">
                            <th scope="row" className="px-4 text-left font-semibold">{name}</th>
                            {actions.map((action, index) => (
                                <td key={ACTIONS[index].action} className="px-4">{action && (<input type="checkbox" aria-label={`${ACTIONS[index].name} ${name}`} className={box} checked={isAllowed(section, action)} onChange={(e) => onToggle(section, action, e.target.checked)}></input>)}</td>
                            ))}
                            <td className="px-4">{special && (<label className="inline-flex items-center gap-2 whitespace-nowrap"><input type="checkbox" className={box} checked={isAllowed(section, special.action)} onChange={(e) => onToggle(section, special.action, e.target.checked)}></input>{special.name}</label>)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    )
}
