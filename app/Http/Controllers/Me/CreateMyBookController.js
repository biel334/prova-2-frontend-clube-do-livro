import BookService from '../../../Services/BookService.js'
import respondError from '../../../../utils/respondError.js'
import { validateBookBody } from './bookBody.js'

/** POST /me/books: o dono é o usuário do token; id_user no corpo é ignorado */
export default async function CreateMyBookController(request, response) {
    const { errors, data } = validateBookBody(request.body, false)
    if (errors.length > 0) {
        return response.status(400).json({ error: errors.join('. ') })
    }
    try {
        return response.status(201).json(await BookService.create(request.userId, data))
    } catch (error) {
        return respondError(response, error)
    }
}
