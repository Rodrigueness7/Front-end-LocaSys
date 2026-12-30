// Mensagens da API que ainda estão em inglês. O que não estiver aqui aparece como veio
const errors = {
    'Branch already exist': 'Já existe uma filial com esse nome, código ou CNPJ',
    'Email do not match': 'O email e a confirmação estão diferentes',
    'Email is not valid': 'O email não é válido',
    'Exist already equipment': 'Já existe um equipamento com esse código',
    'Exist already supplier': 'Este fornecedor já está cadastrado',
    'Exist already type Equipment': 'Este tipo já está cadastrado',
    'Exist equipment registered in this type': 'Há equipamentos com este tipo, então ele não pode ser alterado',
    'Exist equipments in the sectors': 'Há equipamentos neste setor, então ele não pode ser alterado',
    'Exist user registered in this profile': 'Há usuários com este perfil, então o nome não pode ser alterado',
    'Invalid or expired token': 'Seu login venceu. Entre de novo para continuar',
    'Password do not match': 'A senha e a confirmação estão diferentes',
    'Our password must be at least 8 characters': 'A senha precisa ter pelo menos 8 caracteres',
    'Your password must contain at least one letter.': 'A senha precisa ter pelo menos uma letra',
    'Your password must contain at least one digit.': 'A senha precisa ter pelo menos um número',
    'Your password must contain at least one Special symbol': 'A senha precisa ter pelo menos um símbolo, como @ ou #',
    'Profile already exist': 'Já existe um perfil com esse nome',
    'Sector already exist': 'Este setor já está cadastrado nessa filial',
    'Username or email already registered': 'Já existe um usuário com esse nome de usuário ou email',
    'You cannot change the branch name, as it is registered in the Sector table': 'Há setores nesta filial, então o nome dela não pode ser alterado',
    'You cannot delete a Filial, as it is registered in the Equipment table': 'Há equipamentos nesta filial, então ela não pode ser deletada',
    'You cannot delete a Filial, as it is registered in the Sector table': 'Há setores nesta filial, então ela não pode ser deletada',
    'You cannot delete a Profile, as it is registered in the User table': 'Há usuários com este perfil, então ele não pode ser deletado',
    'You cannot delete a Sector, as it is registered in the Equipment table': 'Há equipamentos neste setor, então ele não pode ser deletado',
    'You cannot delete a Sector, as it is registered in the User table': 'Há usuários neste setor, então ele não pode ser deletado',
    'You cannot delete a Supplier, as it is registered in the Contact table': 'Há contatos deste fornecedor, então ele não pode ser deletado',
    'You cannot delete a Supplier, as it is registered in the Equipment table': 'Há equipamentos deste fornecedor, então ele não pode ser deletado',
    'You cannot delete a type Equipment, as it is registered in the Equipment table': 'Há equipamentos com este tipo, então ele não pode ser deletado'
}

// Estas trazem o nome repetido entre parênteses
const repeated = /^(?:Exist already .+ registered|This branch is already registered): \((.*)\)\s*$/

const translateError = (message) => {
    const text = message?.trim()
    return errors[text] ?? text?.replace(repeated, 'Já existe um cadastro igual: $1') ?? 'Não foi possível salvar'
}

export default translateError
