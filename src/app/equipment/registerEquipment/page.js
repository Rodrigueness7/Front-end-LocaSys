import EquipmentForm from "../equipmentForm"
import formLists from "../formLists"
import getToken from "@/utils/getToken"

export default async function PageRegisterEquipment() {
    const token = await getToken()

    return <EquipmentForm lists={await formLists(token)} token={token}></EquipmentForm>
}
