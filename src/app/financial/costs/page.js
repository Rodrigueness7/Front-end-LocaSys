import Costs from "./costs"
import fetchFinancial from "@/utils/fetchFinancial"
import getToken from "@/utils/getToken"

export default async function PageCosts() {
    const data = await fetchFinancial(await getToken())

    return <Costs {...data}></Costs>
}
