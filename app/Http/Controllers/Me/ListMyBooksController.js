import BookService from '../../../Services/BookService.js'
import respondError from '../../../../utils/respondError.js'

/** GET /me/books: a estante do usuário do token */
export default async function ListMyBooksController(request, response) {
    try {
        return response.json(await BookService.listForUser(request.userId))
    } catch (error) {
        return respondError(response, error)
    }
}
