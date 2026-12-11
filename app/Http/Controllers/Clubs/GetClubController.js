import ClubService from '../../../Services/ClubService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'

/** GET /clubs/:id */
export default async function GetClubController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    try {
        const club = await ClubService.find(id)
        return response.json(club.toJSON())
    } catch (error) {
        return respondError(response, error)
    }
}
