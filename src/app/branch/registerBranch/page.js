import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { jwtDecode } from "jwt-decode"
import fetchLists from "@/utils/fetchLists"
import BranchForm from "../branchForm"

export default async function PageRegisterBranch() {
    const token = (await cookies()).get('token')?.value

    if (!token) {
        redirect('/login')
    }

    const permission = jwtDecode(token).permission

    if (!permission.includes(7)) {
        redirect('/')
    }

    const [branches] = await fetchLists(['findAllBranch'], token)

    return <BranchForm branches={branches ?? []} token={token}></BranchForm>
}
