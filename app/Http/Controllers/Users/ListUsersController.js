import UserService from '../../../Services/UserService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { readPagination } from '../../../../utils/pagination.js'

/** GET /users?page=&limit=: listagem paginada com cache-aside (X-Cache: HIT ou MISS) */
export default async function ListUsersController(request, response) {
    const pagination = readPagination(request.query)
    try {
        const { value, cache } = await CacheService.remember('users', `page=${pagination.page}:limit=${pagination.limit}`, () => UserService.list(pagination))
        response.set('X-Cache', cache)
        return response.json(value)
    } catch (error) {
        return respondError(response, error)
    }
}
