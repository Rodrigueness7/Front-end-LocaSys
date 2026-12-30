'use client'

import Icon from "@/components/icon"
import clearSession from "@/utils/clearSession"
import { readSession } from "@/utils/session"
import { getCookie, setCookie } from "cookies-next"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import LoginField from "./loginField"

const features = [
    { icon: 'equipment', name: 'Equipamentos', text: 'Onde está cada um e com quem.' },
    { icon: 'rental', name: 'Conferência do aluguel', text: 'O que a locadora cobrou e o que era esperado.' },
    { icon: 'log', name: 'Histórico', text: 'Por onde cada equipamento passou.' }
]

const requestToken = async (username, password) => {
    try {
        const response = await fetch(`http://${process.env.NEXT_PUBLIC_LOCALHOST}:3001/login`, {
            method: 'POST',
            body: JSON.stringify({ username, password }),
            headers: { 'content-type': 'application/json' }
        })
        const { successMessage, token } = await response.json()
        return successMessage ? { token } : { error: 'Usuário ou senha incorretos. Confira e tente de novo.' }
    } catch {
        return { error: 'Não foi possível falar com o servidor. Veja se a API está ligada e tente de novo.' }
    }
}

const Logo = ({ className = '' }) => (
    <div className={`flex items-center gap-3 text-2xl font-bold ${className}`}>
        <span className="w-[46px] h-[46px] flex items-center justify-center rounded-xl bg-indigo-600 text-white"><Icon name="equipment" className="w-[26px] h-[26px]"></Icon></span>
        Locasys
    </div>
)

export default function Login() {
    const router = useRouter()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [isPasswordVisible, setIsPasswordVisible] = useState(false)
    const [error, setError] = useState('')
    const [isEntering, setIsEntering] = useState(false)

    // Quem chegou aqui sem login não pode encontrar os dados de quem usou antes
    useEffect(() => {
        if (!getCookie('token')) clearSession()
    }, [])

    const submit = async (e) => {
        e.preventDefault()
        if (isEntering) return

        setIsEntering(true)
        const answer = await requestToken(username.trim(), password)

        if (answer.error) {
            setError(answer.error)
            return setIsEntering(false)
        }

        const { user, permission, exp } = readSession(answer.token)
        clearSession()
        // O acesso sai do navegador junto com a validade dele na API
        setCookie('token', answer.token, { expires: new Date(exp * 1000), sameSite: 'lax' })
        localStorage.setItem('username', user)
        localStorage.setItem('permission', permission)
        router.push('/')
    }

    return (
        <main className="w-full min-h-screen flex bg-tint-page text-slate-900">
            <section className="hidden lg:flex lg:w-[46%] flex-col px-14 py-12 bg-slate-800 text-white">
                <Logo></Logo>
                <div className="my-auto py-10">
                    <h2 className="mb-10 text-[34px] leading-tight font-bold">Controle dos equipamentos alugados</h2>
                    <ul className="flex flex-col gap-7">
                        {features.map(({ icon, name, text }) => (
                            <li key={name} className="flex items-start gap-4">
                                <span className="shrink-0 w-[46px] h-[46px] flex items-center justify-center rounded-xl bg-slate-700 text-indigo-200"><Icon name={icon} className="w-6 h-6"></Icon></span>
                                <div><strong className="text-[17px]">{name}</strong><p className="mt-1 text-[15px] text-slate-300">{text}</p></div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            <section className="flex-1 min-w-0 px-6 py-10 flex items-center justify-center">
                <div className="w-full max-w-[390px]">
                    <Logo className="mb-10 lg:hidden"></Logo>
                    <h1 className="text-[28px] font-bold">Entrar</h1>
                    <p className="mt-2 mb-7 text-[15px] text-slate-600">Use o seu usuário e a sua senha.</p>
                    <form onSubmit={submit} className="flex flex-col gap-[18px]">
                        {error && (
                            <p role="alert" className="flex items-center gap-2.5 px-3.5 py-3 bg-red-50 border border-red-200 rounded-[10px] text-[15px] text-red-800"><Icon name="alert" className="shrink-0 w-5 h-5"></Icon>{error}</p>
                        )}
                        <LoginField label="Usuário" icon="person" name="username" autoComplete="username" placeholder="Seu nome de usuário" autoFocus={true} value={username} onChange={setUsername}></LoginField>
                        <LoginField label="Senha" icon="lock" name="password" type={isPasswordVisible ? 'text' : 'password'} autoComplete="current-password" placeholder="Sua senha" value={password} onChange={setPassword}>
                            <button type="button" aria-label={isPasswordVisible ? 'Esconder a senha' : 'Mostrar a senha'} title={isPasswordVisible ? 'Esconder a senha' : 'Mostrar a senha'} onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="absolute right-1.5 top-1.5 w-[38px] h-[38px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"><Icon name={isPasswordVisible ? 'eyeOff' : 'eye'} className="w-5 h-5"></Icon></button>
                        </LoginField>
                        <button type="submit" disabled={isEntering} className="h-[50px] rounded-[10px] bg-indigo-600 text-white font-bold hover:bg-indigo-700 disabled:opacity-60">{isEntering ? 'Entrando...' : 'Entrar'}</button>
                    </form>
                    <p className="mt-5 text-center text-sm text-slate-600">Esqueceu a senha? Fale com o administrador do sistema.</p>
                </div>
            </section>
        </main>
    )
}
