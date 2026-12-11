import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import SyncElasticJob from '../../../Jobs/SyncElasticJob.js'
import respondError from '../../../../utils/respondError.js'
import { isEmail, isFilled } from '../../../../utils/validators.js'

/** POST /users (público, sem token): cadastro com bcrypt. Responde na hora; quem indexa no Elastic é o worker */
export default async function CreateUserController(request, response) {
    const { name, email, password } = request.body ?? {}
    const errors = [
        ...(isFilled(name) ? [] : ['Nome é obrigatório']),
        ...(isEmail(email) ? [] : ['E-mail inválido']),
        ...(String(password ?? '').length >= 6 ? [] : ['A senha precisa ter ao menos 6 caracteres'])
    ]

    if (errors.length > 0) {
        return response.status(400).json({ error: errors.join('. ') })
    }
    try {
        const user = await UserService.create({ name, email, password })
        await CacheService.invalidate('users')
        await SyncElasticJob.dispatch({ id: user.id })
        return response.status(201).json(user)
    } catch (error) {
        return respondError(response, error)
    }
}
