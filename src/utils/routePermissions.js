// Permissão que cada tela exige. É o único lugar onde isso é definido: o middleware bloqueia por aqui, e o menu mostra por aqui.
// Vale também para o que vem depois do endereço, como /users/updateUser/5. Tela que não estiver na lista fica bloqueada
const routePermissions = {
    '/equipment': 1,
    '/equipment/registerEquipment': 2,
    '/equipment/updateEquipment': 3,
    '/branch': 6,
    '/branch/registerBranch': 7,
    '/branch/updateBranch': 8,
    '/users': 10,
    '/users/registerUser': 11,
    '/users/updateUser': 12,
    '/profile': 15,
    '/profile/registerProfile': 16,
    '/profile/updateProfile': 17,
    '/sector': 19,
    '/reportComparative': 31,
    '/logs': 35,
    '/supplier': 44,
    '/supplier/registerSupplier': 45,
    '/supplier/updateSupplier': 46,
    '/typeEquipment': 48
}

// Só precisam do login
const openRoutes = ['/']

// Vale a regra mais específica: /users/updateUser/5 usa a de /users/updateUser, e /users/report usa a de /users
export const permissionOf = (pathname) => {
    const route = Object.keys(routePermissions)
        .filter(item => pathname === item || pathname.startsWith(`${item}/`))
        .sort((a, b) => b.length - a.length)[0]
    return routePermissions[route]
}

export const canOpen = (permission, pathname) => openRoutes.includes(pathname) || permission.includes(permissionOf(pathname))
