import Users from './users'
import fetchLists from "@/utils/fetchLists"
import { sectorLabel } from '@/utils/userSectors'
import fetchMainList from "@/utils/fetchMainList"
import getToken from "@/utils/getToken"

export default async function PageUsers() {
    const token = await getToken()

    const dataUsers = await fetchMainList('findAllUser', token)
    const [sectors, usersSectors] = (await fetchLists(['findAllSector', 'findAllUser_sector'], token)).map(list => list ?? [])

    const data = dataUsers.flatMap(user => {
    const userSectors = usersSectors.filter(
        sector => sector.idUser === user.idUser
    );

    // Usuário sem setor também aparece, para poder ser corrigido na edição
    return (userSectors.length > 0 ? userSectors : [{}]).map((userSector, index) => ({
        index: index,
        id: user.idUser + '-' + index,
        Nome: user.firstName,
        Sobrenome: user.lastName,
        CPF: user.cpf,
        Usuario: user.username,
        Email: user.email,
        Setor: sectorLabel(sectors, userSector.idSector, userSector.Sector?.sector),
        Perfil: user.Profile?.profile ?? '',
    }));
});

    return (
        <Users tableUsers={data}></Users>
    )
}
