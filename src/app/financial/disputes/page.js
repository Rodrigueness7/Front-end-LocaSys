import Disputes from "./disputes"
import fetchFinancial from "@/utils/fetchFinancial"
import getToken from "@/utils/getToken"

export default async function PageDisputes({ searchParams }) {
    const data = await fetchFinancial(await getToken())
    // O resumo abre a lista no mesmo mês e na mesma filial
    const { mes, filial } = await searchParams
    return <Disputes {...data} key={`${mes} ${filial}`} initialMonth={mes} initialBranch={filial}></Disputes>
}
