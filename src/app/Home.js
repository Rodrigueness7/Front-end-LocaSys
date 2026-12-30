import Link from "next/link"
import ImportBadge from "@/components/importBadge"
import { equipmentsByBranch, importStatus, inCirculation, inSituation, rentalAlerts, totalValue, withCompany } from "@/utils/summary"

const card = 'bg-white border border-tint-border rounded-xl shadow-sm'
const link = 'text-sm font-semibold text-indigo-700 hover:underline'
const line = 'flex-1 min-h-11 max-h-14 flex items-center justify-between gap-3 border-t border-slate-100 first:border-0'
const money = (value) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function Tile({ name, value, detail, href }) {
    const content = (
        <>
            <span className="block text-sm text-slate-600">{name}</span>
            <strong className="block my-1 text-[28px] leading-tight">{value}</strong>
            <span className="block text-[13px] text-slate-600">{detail}</span>
        </>
    )
    return href
        ? <Link href={href} className={`${card} flex-1 min-w-[180px] px-5 py-3.5 hover:border-indigo-500`}>{content}</Link>
        : <div className={`${card} flex-1 min-w-[180px] px-5 py-3.5`}>{content}</div>
}

function Block({ title, action, wide, children }) {
    return (
        <section className={`${card} ${wide ? 'lg:flex-[1.5]' : 'lg:flex-1'} min-w-0 min-h-[15rem] lg:min-h-0 px-5 py-4 flex flex-col`}>
            <div className="mb-2 flex items-center justify-between gap-3"><h2 className="font-bold">{title}</h2>{action}</div>
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col text-[15px]">{children}</div>
        </section>
    )
}

const Empty = ({ children }) => <p className="my-auto text-center text-slate-600">{children}</p>

export default function PageHome({ branch, equipments, equipmentRental, equipmentHistory, logs }) {
    const current = inCirculation(equipments)
    const inUse = inSituation(current, 'Ativo')
    const rent = totalValue(withCompany(equipments))
    const branches = current ? equipmentsByBranch(current) : []
    const withoutCode = current?.filter(item => !item.codProd).length

    const names = Array.isArray(branch) ? branch.map(item => item.branch) : []
    const periods = equipmentRental ? importStatus(equipmentRental).filter(item => names.includes(item.branch)) : []
    const alerts = equipmentRental && equipmentHistory ? rentalAlerts(periods, equipmentRental, equipmentHistory) : []
    const lastLogs = logs ? [...logs].sort((a, b) => b.idLog - a.idLog).slice(0, 4) : []

    return (
        <main className="flex-1 min-w-0 h-screen overflow-y-auto p-6 flex flex-col gap-4 bg-tint-page text-slate-900">
            <h1 className="text-2xl font-bold">Início</h1>
            {!equipments && !equipmentRental && !logs && (<p className="text-slate-600">Escolha uma opção no menu ao lado.</p>)}
            {current && (
                <div className="shrink-0 flex flex-wrap gap-4">
                    <Tile name="Em uso" value={inUse.length} detail={current.length > 0 ? `${Math.round(inUse.length / current.length * 100)}% dos equipamentos` : 'Nenhum equipamento'} href="/equipment?situacao=Ativo"></Tile>
                    <Tile name="Na reserva" value={inSituation(current, 'Reserva').length} detail="Prontos para entregar" href="/equipment?situacao=Reserva"></Tile>
                    <Tile name="Pendentes" value={inSituation(current, 'Pendente').length} detail="Aguardando definição" href="/equipment?situacao=Pendente"></Tile>
                    {rent !== '' && (<Tile name="Aluguel por mês" value={money(rent)} detail="Tudo que ainda não foi devolvido"></Tile>)}
                </div>
            )}
            {(current || equipmentRental) && (
                <div className="shrink-0 lg:flex-1 lg:min-h-[15rem] flex flex-col lg:flex-row gap-4">
                    {current && (
                        <Block title="Equipamentos por filial" wide={true}>
                            {branches.map(({ branch, total }) => (
                                <Link key={branch} href={`/equipment?filial=${encodeURIComponent(branch)}`} title={`Ver os equipamentos de ${branch}`} className="group flex-1 min-h-9 max-h-14 flex items-center gap-3">
                                    <span className="w-32 shrink-0 truncate group-hover:underline">{branch}</span>
                                    <span className="flex-1 flex items-center gap-2 pr-10">
                                        <span className="h-[18px] min-w-1 rounded-r bg-indigo-600" style={{ width: `${total / branches[0].total * 100}%` }}></span>
                                        <strong className="w-0">{total}</strong>
                                    </span>
                                </Link>
                            ))}
                            {branches.length === 0 && (<Empty>Nenhum equipamento cadastrado.</Empty>)}
                        </Block>
                    )}
                    {equipmentRental && (
                        <Block title="Planilhas do aluguel" action={<Link href="/reportComparative" className={link}>Abrir conferência</Link>}>
                            {periods.map(item => (
                                <div key={item.idBranch} className={line}>
                                    <span className="min-w-0"><strong className="block truncate">{item.branch}</strong><span className="text-[13px] text-slate-600">até {item.until}</span></span>
                                    <ImportBadge isMissing={item.isMissing}>{item.status}</ImportBadge>
                                </div>
                            ))}
                            {periods.length === 0 && (<Empty>Nenhuma planilha importada.</Empty>)}
                        </Block>
                    )}
                </div>
            )}
            {(current || logs) && (
                <div className="shrink-0 lg:flex-1 lg:min-h-[15rem] flex flex-col lg:flex-row gap-4">
                    {current && (
                        <Block title="Precisa de atenção" wide={true}>
                            {alerts.map(({ branch, report, label, total }) => (
                                <div key={branch + report} className={line}>
                                    <span className="min-w-0 truncate">{label} <span className="text-slate-600">· {branch}</span></span>
                                    <Link href={`/reportComparative?filial=${encodeURIComponent(branch)}&relatorio=${report}`} className={`${link} shrink-0`}>Ver {total}</Link>
                                </div>
                            ))}
                            {withoutCode > 0 && (
                                <div className={line}><span>Equipamentos sem código</span><Link href="/equipment?semCodigo=1" className={`${link} shrink-0`}>Ver {withoutCode}</Link></div>
                            )}
                            {alerts.length === 0 && withoutCode === 0 && (<Empty>Nada para conferir.</Empty>)}
                        </Block>
                    )}
                    {logs && (
                        <Block title="Últimas movimentações" action={<Link href="/logs" className={link}>Ver log</Link>}>
                            {lastLogs.map(item => (
                                <div key={item.idLog} className={line}>
                                    <span className="min-w-0 truncate" title={item.description}><strong>{item['User']?.username}</strong> · {item.description}</span>
                                    <span className="shrink-0 text-[13px] text-slate-600">{new Date(item.actionDate).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' })}</span>
                                </div>
                            ))}
                            {lastLogs.length === 0 && (<Empty>Nenhuma movimentação ainda.</Empty>)}
                        </Block>
                    )}
                </div>
            )}
        </main>
    )
}
