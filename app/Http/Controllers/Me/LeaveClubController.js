import ClubService from '../../../Services/ClubService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'

/** DELETE /me/clubs/:id: desassocia o usuário do token do clube */
export default async function LeaveClubController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    try {
        await ClubService.leave(request.userId, id)
        await CacheService.invalidate('clubs')
        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
