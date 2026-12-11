import ClubService from '../../../Services/ClubService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'

/** POST /me/clubs { clubIds: [1, 2] }: associa o usuário do token a cada clube do array (N×N) */
export default async function JoinClubsController(request, response) {
    const rawIds = request.body?.clubIds
    const ids = Array.isArray(rawIds) ? rawIds.map(toPositiveInt) : []

    if (ids.length === 0 || ids.includes(null)) {
        return response.status(400).json({ error: 'Envie clubIds: um array com os ids dos clubes' })
    }
    try {
        const clubs = await ClubService.join(request.userId, ids)
        await CacheService.invalidate('clubs')
        return response.status(201).json(clubs)
    } catch (error) {
        return respondError(response, error)
    }
}
