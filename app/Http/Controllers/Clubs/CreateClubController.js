import ClubService from '../../../Services/ClubService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { validateClubBody } from './clubBody.js'

/** POST /clubs */
export default async function CreateClubController(request, response) {
    const { errors, data } = validateClubBody(request.body, false)
    if (errors.length > 0) {
        return response.status(400).json({ error: errors.join('. ') })
    }
    try {
        const club = await ClubService.create(data)
        await CacheService.invalidate('clubs')
        return response.status(201).json(club)
    } catch (error) {
        return respondError(response, error)
    }
}
