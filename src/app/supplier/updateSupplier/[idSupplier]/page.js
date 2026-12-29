import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import fetchData from "@/utils/fetchData"
import fetchLists from "@/utils/fetchLists"
import { formatMoney } from "@/utils/money"
import { inSituation, totalValue, withCompany } from "@/utils/summary"
import SupplierForm from "../../supplierForm"

export default async function PageUpdateSupplier({ params }) {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(46)) {
        redirect('/')
    }

    const idSupplier = Number((await params).idSupplier)
    const supplier = await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/findSupplier/${idSupplier}`, token)

    if (supplier.message || supplier.errorMessage) {
        redirect('/supplier')
    }

    const [data] = await fetchLists(['findAllEquipment'], token)
    const equipments = withCompany(data)?.filter(item => item['Supplier']?.idSupplier === idSupplier)
    const rent = totalValue(equipments)
    const summary = equipments && [
        ...[['Em uso', 'Ativo'], ['Na reserva', 'Reserva'], ['Pendentes', 'Pendente'], ['Inativos', 'Inativo']].map(([name, situation]) => [name, inSituation(equipments, situation).length]),
        ['Total', equipments.length],
        ['Aluguel por mês', rent === '' ? '' : `R$ ${formatMoney(rent)}`]
    ]

    return <SupplierForm supplier={supplier} summary={summary} token={token}></SupplierForm>
}
