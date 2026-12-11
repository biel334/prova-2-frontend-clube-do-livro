import { BOOK_STATUSES } from '../../../Services/BookService.js'
import { isFilled } from '../../../../utils/validators.js'

/** Validação do corpo de livro, compartilhada pelo create (tudo obrigatório) e pelo update (parcial) */
export function validateBookBody(body, isPartial) {
    const { title, author, year, status } = body ?? {}
    const maxYear = new Date().getFullYear() + 1
    const hasYear = year !== undefined && year !== null && year !== ''
    const numericYear = hasYear ? Number(year) : null
    const isYearValid = !hasYear || (Number.isInteger(numericYear) && numericYear > 0 && numericYear <= maxYear)

    const errors = [
        ...((isPartial && title === undefined) || isFilled(title) ? [] : ['Título é obrigatório']),
        ...((isPartial && author === undefined) || isFilled(author) ? [] : ['Autor é obrigatório']),
        ...(isYearValid ? [] : ['Ano inválido']),
        ...(status === undefined || BOOK_STATUSES.includes(status) ? [] : [`Status deve ser: ${BOOK_STATUSES.join(', ')}`])
    ]

    const data = { title, author, status, ...(year !== undefined ? { year: numericYear } : {}) }

    return { errors, data }
}
