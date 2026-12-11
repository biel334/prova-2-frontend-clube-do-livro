import BookModel from '../Models/BookModel.js'
import ServiceError from '../../utils/ServiceError.js'

export const BOOK_STATUSES = ['quero-ler', 'lendo', 'lido']

/**
 * Estante do usuário (1×N). O dono vem SEMPRE do parâmetro userId (que o Controller tira do token):
 * toda consulta filtra por id_user, então um usuário nunca enxerga o livro de outro.
 */
const BookService = {
    async listForUser(userId) {
        const books = await BookModel.findAll({ where: { id_user: userId }, order: [['id', 'DESC']] })
        return books.map((book) => book.toJSON())
    },

    async findForUser(userId, id) {
        const book = await BookModel.findOne({ where: { id, id_user: userId } })
        if (!book) {
            throw new ServiceError(404, 'Livro não encontrado na sua estante')
        }
        return book
    },

    async create(userId, { title, author, year, status }) {
        const book = await BookModel.create({
            id_user: userId,
            title: title.trim(),
            author: author.trim(),
            year: year ?? null,
            status: status ?? 'quero-ler'
        })
        return book.toJSON()
    },

    async update(userId, id, { title, author, year, status }) {
        const book = await BookService.findForUser(userId, id)
        await book.update({
            ...(title ? { title: title.trim() } : {}),
            ...(author ? { author: author.trim() } : {}),
            ...(year !== undefined ? { year } : {}),
            ...(status ? { status } : {})
        })
        return book.toJSON()
    },

    async remove(userId, id) {
        const book = await BookService.findForUser(userId, id)
        await book.destroy()
    }
}

export default BookService
