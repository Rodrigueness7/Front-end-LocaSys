import Equipment from './equipment'
import fetchLists from "@/utils/fetchLists"
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageEquipment({ searchParams }) {
    const token = await getToken()

    const equipment = await fetchMainList('findAllEquipment', token)

    let data = equipment.filter(itens => itens.deletedAt == null).map(itens => {
        let result = {
            id: itens.idEquipment,
            ['Código']: itens.codProd,
            ['Equipamento']: itens.equipment,
            ['Tipo']: itens['TypeEquipment'].typeEquipment,
            ['Data Entrada']: new Date(itens.entryDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
            ['Data Retorno']: itens.returnDate ? new Date(itens.returnDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '',
            ['Usuario']: itens['User'] == null ? '' : itens['User'].username,
            ['Filial']: itens['Branch'].branch,
            ['Setor']: itens['Sector'] == null ? '' : itens['Sector'].sector,
            ['Fornecedor']: itens['Supplier'].supplier,
            ['Situação']: itens['Situation'].situation,

        }
        if(itens.value !== undefined) {
            result['Valor'] = itens.value
        }
        return result
    })

    // A lista que a pessoa não pode ver fica vazia
    const [dataUser, dataUser_sector, dataSector, dataType, dataBranch, dataSituation] = (await fetchLists([
        'findAllUser', 'findAllUser_sector', 'findAllSector', 'findAllTypeEquipment', 'findAllBranch', 'findAllSituation'
    ], token)).map(list => list ?? [])

    // O painel do início abre a lista já filtrada
    const { filial = '', situacao = '', semCodigo } = await searchParams
    const initialFilter = { branch: filial, situation: situacao, withoutCode: semCodigo !== undefined }

    return (
        <Equipment key={JSON.stringify(initialFilter)} initialFilter={initialFilter} tableEquipment={data} token={token} dataUser={dataUser} dataUser_sector={dataUser_sector} dataSector={dataSector} dataType={dataType} dataBranch={dataBranch} dataSituation={dataSituation}></Equipment>
    )
}
