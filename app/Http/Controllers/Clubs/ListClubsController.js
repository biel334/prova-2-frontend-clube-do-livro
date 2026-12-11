import ClubService from '../../../Services/ClubService.js'
import CacheService from '../../../Services/CacheService.js'
import respondError from '../../../../utils/respondError.js'
import { readPagination } from '../../../../utils/pagination.js'

/** GET /clubs?page=&limit=: listagem paginada com cache-aside (X-Cache) */
export default async function ListClubsController(request, response) {
    const pagination = readPagination(request.query, 20)
    try {
        const { value, cache } = await CacheService.remember('clubs', `page=${pagination.page}:limit=${pagination.limit}`, () => ClubService.list(pagination))
        response.set('X-Cache', cache)
        return response.json(value)
    } catch (error) {
        return respondError(response, error)
    }
}
