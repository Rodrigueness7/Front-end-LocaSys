// permission é a permissão de leitura da tela. Item com tabs abre a primeira aba permitida
const menuItems = [
    { name: 'Início', icon: 'home', href: '/' },
    { name: 'Equipamentos', icon: 'equipment', href: '/equipment', permission: 1 },
    { name: 'Conferência do aluguel', icon: 'rental', href: '/reportComparative', permission: 31 },
    {
        name: 'Cadastros', icon: 'folder', tabs: [
            { name: 'Filiais', href: '/branch', permission: 6 },
            { name: 'Setores', href: '/sector', permission: 19 },
            { name: 'Fornecedores', href: '/supplier', permission: 44 },
            { name: 'Tipos de equipamento', href: '/typeEquipment', permission: 48 }
        ]
    },
    {
        name: 'Usuários', icon: 'users', tabs: [
            { name: 'Usuários', href: '/users', permission: 10 },
            { name: 'Perfis', href: '/profile', permission: 15 }
        ]
    },
    { name: 'Log', icon: 'log', href: '/logs', permission: 35 }
]

const isAllowed = (permission) => (item) => item.permission === undefined || permission.includes(item.permission)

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
