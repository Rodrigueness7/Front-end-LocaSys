import Summary from "./summary"
import fetchFinancial from "@/utils/fetchFinancial"
import getToken from "@/utils/getToken"

export default async function PageSummary() {
    const data = await fetchFinancial(await getToken())

    return <Summary {...data}></Summary>
}
