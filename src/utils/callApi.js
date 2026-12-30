import addData from "./addData.js"
import deleteData from "./deleteData.js"
import translateError from "./apiErrors.js"
import updateData from "./updateData.js"

// Chama a API e devolve { success } ou { error }
export default async function callApi(method, path, token, data) {
    const url = `http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/${path}`
    let result
    const setResult = (value) => { result = value }

    if (method === 'DELETE') await deleteData(url, token, setResult)
    else await (method === 'POST' ? addData : updateData)(url, data, token, setResult)
    return result.error === undefined && result.success ? { success: /^(delete|inactivate)/.test(path) ? 'Deletado com sucesso' : 'Salvo com sucesso' } : { error: translateError(result.error) }
}
