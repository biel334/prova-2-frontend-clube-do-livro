import ClubService from '../../../Services/ClubService.js'
import respondError from '../../../../utils/respondError.js'

/** GET /me/clubs: os clubes (salas) de que o usuário do token participa */
export default async function ListMyClubsController(request, response) {
    try {
        return response.json(await ClubService.listForUser(request.userId))
    } catch (error) {
        return respondError(response, error)
    }
}
