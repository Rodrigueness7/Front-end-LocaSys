import fetchLists from "../../utils/fetchLists"
import { countBy, inCirculation } from "../../utils/summary"
import Supplier from "./supplier"
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageSupplier() {
    const token = await getToken()

    const dataSupplier = await fetchMainList('findAllSupplier', token)

    const [equipments] = await fetchLists(['findAllEquipment'], token)
    const equipmentsOf = countBy(inCirculation(equipments), item => item['Supplier']?.idSupplier)

    const formattedData = dataSupplier.map(item => {
        return {
            ['id'] : item.idSupplier,
            ['Fornecedor'] : item.supplier,
            ['Email'] : item.email,
            ['Contato'] : item.contact,
            ['Telefone'] : item.telephone,
            ['CNPJ'] : item.CNPJ,
            ['Endereço'] : item.address,
            ['Cep'] : item.zipCode,
            ['Estado'] : item.state,
            ['Cidade'] : item.city,
            ['Equipamentos'] : equipmentsOf(item.idSupplier)
        }
    })

    return (
        <Supplier tableSupplier={formattedData}></Supplier>
    )
}
