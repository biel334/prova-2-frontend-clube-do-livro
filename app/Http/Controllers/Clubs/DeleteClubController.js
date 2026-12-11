import ClubService from '../../../Services/ClubService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'

/** DELETE /clubs/:id */
export default async function DeleteClubController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    try {
        await ClubService.remove(id)
        await CacheService.invalidate('clubs')
        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
