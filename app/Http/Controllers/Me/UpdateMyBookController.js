import BookService from '../../../Services/BookService.js'
import respondError from '../../../../utils/respondError.js'
import { toPositiveInt } from '../../../../utils/validators.js'
import { validateBookBody } from './bookBody.js'

/** PUT /me/books/:id: só acha o livro se ele for do usuário do token */
export default async function UpdateMyBookController(request, response) {
    const id = toPositiveInt(request.params.id)
    if (!id) {
        return response.status(400).json({ error: 'id inválido' })
    }
    const { errors, data } = validateBookBody(request.body, true)
    if (errors.length > 0) {
        return response.status(400).json({ error: errors.join('. ') })
    }
    try {
        return response.json(await BookService.update(request.userId, id, data))
    } catch (error) {
        return respondError(response, error)
    }
}
