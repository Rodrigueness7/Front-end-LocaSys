import { redirect } from "next/navigation"
import fetchLists from "./fetchLists.js"

// Lista principal de uma tela. Se a permissão foi tirada depois do login, a API recusa, e a pessoa volta ao início
export default async function fetchMainList(name, token) {
    const [list] = await fetchLists([name], token)
    return list ?? redirect('/')
}
