import { NextResponse } from "next/server"
import { readSession } from "@/utils/session"

// Nenhuma tela abre sem um login válido, nem as de PDF. A permissão de cada tela é conferida na própria página
export function middleware(request) {
    if (readSession(request.cookies.get('token')?.value)) return NextResponse.next()

    const response = NextResponse.redirect(new URL('/login', request.url))
    response.cookies.delete('token')
    return response
}

// Tudo, menos o login e os arquivos do Next
export const config = { matcher: ['/((?!login|_next/|favicon.ico).*)'] }
