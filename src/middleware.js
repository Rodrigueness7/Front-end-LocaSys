import { NextResponse } from "next/server"
import { canOpen } from "@/utils/routePermissions"
import { readSession } from "@/utils/session"

// Proteção de todas as telas, inclusive as de PDF: sem login válido vai para o login, e sem permissão vai para o início.
// Os dados continuam protegidos pela API, que confere a permissão no banco a cada pedido
export function middleware(request) {
    const session = readSession(request.cookies.get('token')?.value)

    if (!session) {
        const response = NextResponse.redirect(new URL('/login', request.url))
        response.cookies.delete('token')
        return response
    }

    if (!canOpen(session.permission, request.nextUrl.pathname)) {
        return NextResponse.redirect(new URL('/', request.url))
    }

    return NextResponse.next()
}

// Tudo, menos o login e os arquivos do Next
export const config = { matcher: ['/((?!login$|_next/|favicon.ico$).*)'] }
