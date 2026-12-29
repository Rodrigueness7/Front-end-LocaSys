export default function ImportBadge({ isMissing, children }) {
    return <span className={`shrink-0 px-2.5 py-1 rounded-full text-[13px] font-semibold whitespace-nowrap ${isMissing ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>{children}</span>
}
