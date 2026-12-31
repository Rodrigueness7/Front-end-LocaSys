import { monthName } from "@/utils/financial"
import { formatMoney } from "@/utils/money"

const HEIGHT = 150
const shortName = (month) => {
    const [name, , year] = monthName(month).split(' ')
    return `${name.slice(0, 3)}/${year.slice(2)}`
}
const signed = (value) => value === 0 ? 'Igual' : `${value > 0 ? '+' : '−'} R$ ${formatMoney(Math.abs(value))}`

// Duas barras por mês. O valor exato aparece ao passar o mouse ou com Tab
export default function MonthChart({ months }) {
    const highest = Math.max(1, ...months.flatMap(item => [item.charged, item.expected]))
    const height = (value) => Math.max(2, value / highest * HEIGHT)

    return (
        <div className="mt-auto pt-3 flex">
            {months.map(({ month, charged, expected, difference }) => (
                <div key={month} tabIndex={0} aria-label={`${monthName(month)}: cobrado R$ ${formatMoney(charged)}, esperado R$ ${formatMoney(expected)}`} className="group relative flex-1 min-w-0 flex flex-col items-center rounded-lg hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                    <div className="flex items-end gap-0.5" style={{ height: HEIGHT }}>
                        <span className="w-7 rounded-t bg-indigo-600" style={{ height: height(charged) }}></span>
                        <span className="w-7 rounded-t bg-teal-600" style={{ height: height(expected) }}></span>
                    </div>
                    <span className="w-full pt-1.5 border-t border-slate-300 text-center text-[13px] text-slate-600">{shortName(month)}</span>
                    <strong className={`text-[13px] whitespace-nowrap ${difference > 0 ? 'text-red-700' : difference < 0 ? 'text-teal-700' : 'text-slate-600'}`}>{signed(difference)}</strong>
                    <div aria-hidden="true" className="pointer-events-none hidden group-hover:block group-focus-visible:block absolute z-20 bottom-14 px-3 py-2 bg-slate-900 text-white text-[13px] rounded-lg whitespace-nowrap shadow-lg">
                        <strong className="block">{monthName(month)}</strong>
                        Cobrado: R$ {formatMoney(charged)}<br></br>Esperado: R$ {formatMoney(expected)}
                    </div>
                </div>
            ))}
        </div>
    )
}
