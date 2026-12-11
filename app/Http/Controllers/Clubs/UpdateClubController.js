import ClubService from '../../../Services/ClubService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'
import { validateClubBody } from './clubBody.js'

/** PUT /clubs/:id */
export default async function UpdateClubController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    const { errors, data } = validateClubBody(request.body, true)
    if (errors.length > 0) {
        return response.status(400).json({ error: errors.join('. ') })
    }
    try {
        const club = await ClubService.update(id, data)
        await CacheService.invalidate('clubs')
        return response.json(club)
    } catch (error) {
        return respondError(response, error)
    }
}
