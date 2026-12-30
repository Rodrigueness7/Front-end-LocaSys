const toDate = (day) => day.split('-').reverse().join('/')

const periodOf = ({ start, end, isReturn }) => {
    if (isReturn) return `em ${toDate(start)}`
    if (!end) return `desde ${toDate(start)}`
    return end > start ? `${toDate(start)} a ${toDate(end)}` : `em ${toDate(end)}`
}

// steps é o resultado de utils/equipmentTimeline
export default function EquipmentTimeline({ steps }) {
    if (steps.length === 0) return <p className="text-[15px] text-slate-600">Nenhum histórico gravado.</p>

    return (
        <ol className="ml-1.5 flex flex-col gap-4 border-l-2 border-tint-border">
            {steps.map((step, index) => (
                <li key={step.id} className="relative pl-5 text-[15px] text-slate-700">
                    <span className={`absolute -left-[7px] top-1.5 w-3 h-3 rounded-full border-[3px] bg-white ${index === 0 ? 'border-indigo-600' : 'border-indigo-300'}`}></span>
                    <strong className="text-slate-900">{step.isReturn ? 'Devolvido' : step.user || 'Sem usuário'}</strong>{step.sector && ` · ${step.sector}`}
                    <span className="block text-[13px] text-slate-600 break-words">{step.isReturn ? step.reason : step.branch}</span>
                    <span className="block text-[13px] text-slate-600">{periodOf(step)}</span>
                </li>
            ))}
        </ol>
    )
}
