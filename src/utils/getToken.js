import { cookies } from "next/headers"

// O middleware já garantiu que existe um login válido
export default async function getToken() {
    return (await cookies()).get('token')?.value
}
