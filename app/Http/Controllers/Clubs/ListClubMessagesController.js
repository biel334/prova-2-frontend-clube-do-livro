import ClubService from '../../../Services/ClubService.js'
import MessageService from '../../../Services/MessageService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'

/** GET /clubs/:id/messages: histórico da sala. Mesma regra do chat: só quem participa do clube lê */
export default async function ListClubMessagesController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    try {
        const isMember = await ClubService.isMember(request.userId, id)
        if (!isMember) {
            return response.status(403).json({ error: 'Você não participa deste clube' })
        }
        return response.json(await MessageService.latest(id, 50))
    } catch (error) {
        return respondError(response, error)
    }
}
