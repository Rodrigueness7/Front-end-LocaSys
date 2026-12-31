import SupplierForm from "../supplierForm"
import getToken from "@/utils/getToken"

export default async function PageRegisterSupplier() {
    const token = await getToken()

    return <SupplierForm token={token}></SupplierForm>
}
