import fetchLists from "@/utils/fetchLists"
import BranchForm from "../branchForm"
import getToken from "@/utils/getToken"

export default async function PageRegisterBranch() {
    const token = await getToken()

    const [branches] = await fetchLists(['findAllBranch'], token)

    return <BranchForm branches={branches ?? []} token={token}></BranchForm>
}
