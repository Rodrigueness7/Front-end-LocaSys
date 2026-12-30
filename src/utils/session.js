import { jwtDecode } from "jwt-decode"

// Dados do login gravado no navegador, ou null se ele não serve mais.
// Aqui só confere o formato e a validade: quem confere a assinatura é a API, que recusa um login falsificado
export const readSession = (token, now = Date.now()) => {
    try {
        const session = jwtDecode(token)
        return Array.isArray(session.permission) && session.exp * 1000 > now ? session : null
    } catch {
        return null
    }
}
