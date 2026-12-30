import { deleteCookie } from "cookies-next"

// Tira do navegador o login e os dados dos relatórios gerados
export default function clearSession() {
    deleteCookie('token')
    localStorage.clear()
    sessionStorage.clear()
}
