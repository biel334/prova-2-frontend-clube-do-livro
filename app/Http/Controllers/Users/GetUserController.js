import UserService from '../../../Services/UserService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'

/** GET /users/:id: o perfil público de um usuário (só leitura, sem senha) */
export default async function GetUserController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    try {
        return response.json(await UserService.findById(id))
    } catch (error) {
        return respondError(response, error)
    }
}
