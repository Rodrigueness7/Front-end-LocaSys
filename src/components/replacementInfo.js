import situationColors from "@/components/situationColors"

const money = (value) => Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Dados do equipamento digitado na janela de substituir e o aviso de quando ele não pode ser usado
export default function ReplacementInfo({ found, reason }) {
    const situation = found?.['Situation']?.situation
    const fields = found && [
        ['Tipo', found['TypeEquipment']?.typeEquipment],
        ['Usuário', found['User']?.username ?? 'Sem usuário'],
        ['Setor', found['Sector']?.sector ?? 'Sem setor'],
        ['Filial', found['Branch']?.branch],
        ['Fornecedor', found['Supplier']?.supplier],
        ['Entrada', new Date(found.entryDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })],
        // Quem não pode ver valores não recebe esse campo
        ...(found.value === undefined ? [] : [['Valor', money(found.value)]])
    ]

    return (
        <div aria-live="polite" className="text-[15px] text-slate-900">
            {found && (
                <div className="p-4 bg-tint-page border border-tint-border rounded-lg">
                    <div className="mb-2 flex items-center justify-between gap-3">
                        <strong>{found.equipment}</strong>
                        <span className={`shrink-0 px-2.5 py-1 rounded-full text-[13px] font-semibold ${situationColors[situation] ?? 'bg-slate-200 text-slate-700'}`}>{situation}</span>
                    </div>
                    <dl>
                        {fields.map(([name, value]) => (
                            <div key={name} className="py-1.5 flex justify-between gap-4 border-t border-tint-border"><dt className="text-slate-600">{name}</dt><dd className="font-semibold text-right">{value}</dd></div>
                        ))}
                    </dl>
                </div>
            )}
            {reason && (<p className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800">{reason}</p>)}
        </div>
    )
}
