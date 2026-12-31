import { monthName } from "@/utils/financial"

// Sem planilha não há o que comparar
export const NoRental = () => <p className="px-4 py-10 text-center text-slate-600">Nenhuma planilha importada. Importe a primeira na aba Conferência.</p>

export const MissingNotice = ({ month, branches }) => branches.length > 0 && (
    <p className="mb-3 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-[15px] text-amber-900"><strong>{monthName(month)} está incompleto.</strong> Falta importar a planilha de {branches.join(', ')}.</p>
)
