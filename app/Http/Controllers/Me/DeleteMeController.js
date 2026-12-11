import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import SyncElasticJob from '../../../Jobs/SyncElasticJob.js'
import respondError from '../../../../utils/respondError.js'

/** DELETE /me: exclui a própria conta. O worker tira o usuário do índice do Elasticsearch */
export default async function DeleteMeController(request, response) {
    try {
        await UserService.remove(request.userId)
        await Promise.all([CacheService.invalidate('users'), CacheService.invalidate('clubs')])
        await SyncElasticJob.dispatch({ id: request.userId })
        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
