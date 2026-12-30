import Icon from "@/components/icon"
import situationColors from "@/components/situationColors"
import Link from "next/link"

// Como o equipamento buscado está agora
export default function EquipmentSummary({ equipment, canEdit }) {
    const situation = equipment.isDeleted ? 'Deletado' : equipment.situation
    const fields = [['Usuário', equipment.user || 'Sem usuário'], ['Setor', equipment.sector || 'Sem setor'], ['Filial', equipment.branch]]

    return (
        <section className="mb-4 px-5 py-3.5 flex flex-wrap items-center gap-x-8 gap-y-3 bg-white border border-tint-border rounded-xl shadow-sm">
            <h2 className="mr-auto text-lg font-bold">{equipment.equipment} <span className="text-[15px] font-normal text-slate-600">· Código {equipment.codProd}</span></h2>
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
                {fields.map(([name, value]) => (<div key={name}><dt className="text-[13px] text-slate-600">{name}</dt><dd className="text-[15px] font-semibold">{value}</dd></div>))}
            </dl>
            <span className={`px-2.5 py-1 rounded-full text-[13px] font-semibold ${situationColors[situation] ?? 'bg-slate-100 text-slate-700'}`}>{situation}</span>
            {canEdit && !equipment.isDeleted && (<Link href={`/equipment/updateEquipment/${equipment.id}`} className="inline-flex items-center gap-1.5 h-9 px-3 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"><Icon name="edit" className="w-4 h-4"></Icon>Editar</Link>)}
        </section>
    )
}
