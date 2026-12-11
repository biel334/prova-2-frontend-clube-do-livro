import BookService from '../../../Services/BookService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'

/** DELETE /me/books/:id */
export default async function DeleteMyBookController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    try {
        await BookService.remove(request.userId, id)
        return response.status(204).end()
    } catch (error) {
        return respondError(response, error)
    }
}
