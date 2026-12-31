import { canOpen } from "../utils/routePermissions.js"

// A permissão de cada tela está em utils/routePermissions. Item com tabs abre a primeira aba permitida
const menuItems = [
    { name: 'Início', icon: 'home', href: '/' },
    { name: 'Equipamentos', icon: 'equipment', href: '/equipment' },
    {
        name: 'Financeiro', icon: 'rental', tabs: [
            { name: 'Resumo', href: '/financial/summary' },
            { name: 'Conferência', href: '/reportComparative' },
            { name: 'Custos', href: '/financial/costs' },
            { name: 'A contestar', href: '/financial/disputes' }
        ]
    },
    {
        name: 'Cadastros', icon: 'folder', tabs: [
            { name: 'Filiais', href: '/branch' },
            { name: 'Setores', href: '/sector' },
            { name: 'Fornecedores', href: '/supplier' },
            { name: 'Tipos de equipamento', href: '/typeEquipment' }
        ]
    },
    {
        name: 'Usuários', icon: 'users', tabs: [
            { name: 'Usuários', href: '/users' },
            { name: 'Perfis', href: '/profile' }
        ]
    },
    { name: 'Log', icon: 'log', href: '/logs' }
]

const isAllowed = (permission) => ({ href }) => canOpen(permission, href)

// As telas de criar e editar ficam dentro do endereço da lista
const isAt = (pathname) => ({ href }) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))

export const visibleItems = (permission, pathname) => menuItems.flatMap(({ tabs, ...item }) => {
    const pages = (tabs ?? [item]).filter(isAllowed(permission))
    return pages.length === 0 ? [] : { ...item, href: pages[0].href, isActive: (tabs ?? [item]).some(isAt(pathname)) }
})

export const visibleTabs = (permission, pathname) => {
    const tabs = menuItems.find(item => item.tabs?.some(isAt(pathname)))?.tabs ?? []
    return tabs.filter(isAllowed(permission)).map(tab => ({ ...tab, isActive: isAt(pathname)(tab) }))
}
