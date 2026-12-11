import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import SyncElasticJob from '../../../Jobs/SyncElasticJob.js'
import respondError from '../../../../utils/respondError.js'
import { isEmail, isFilled } from '../../../../utils/validators.js'

/** PUT /me: edita o PRÓPRIO perfil. Antes: PUT /users/:id (o cliente dizia quem era). Agora: o cookie diz */
export default async function UpdateMeController(request, response) {
    const { name, email, password } = request.body ?? {}
    const errors = [
        ...((name === undefined || isFilled(name)) ? [] : ['Nome não pode ficar vazio']),
        ...((email === undefined || isEmail(email)) ? [] : ['E-mail inválido']),
        ...((!password || String(password).length >= 6) ? [] : ['A senha precisa ter ao menos 6 caracteres'])
    ]

    if (errors.length > 0) {
        return response.status(400).json({ error: errors.join('. ') })
    }
    try {
        const user = await UserService.update(request.userId, { name, email, password })
        await CacheService.invalidate('users')
        await SyncElasticJob.dispatch({ id: user.id })
        return response.json(user)
    } catch (error) {
        return respondError(response, error)
    }
}
