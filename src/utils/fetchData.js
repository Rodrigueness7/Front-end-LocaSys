export default async function fetchData(url, token) {
    const res = await fetch(url, {
        headers: {
            'content-type': 'application/json',
            'Authorization': token 
        }
    })

    // A API não aceitou o login
    if (res.status === 401) {
        if (typeof window === 'undefined') (await import('next/navigation')).redirect('/login')
        window.location.replace('/login')
    }
    return await res.json()
}
