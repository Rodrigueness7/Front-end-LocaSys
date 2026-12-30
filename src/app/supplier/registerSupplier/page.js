import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import SupplierForm from "../supplierForm"

export default async function PageRegisterSupplier() {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(45)) {
        redirect('/')
    }

    return <SupplierForm token={token}></SupplierForm>
}
