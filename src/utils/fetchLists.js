import fetchData from "./fetchData.js"
import { listOrNull } from "./summary.js"

// Busca várias listas de uma vez. A que a pessoa não pode ver volta como null
export default function fetchLists(names, token) {
    return Promise.all(names.map(async name =>
        listOrNull(await fetchData(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/${name}`, token))))
}
