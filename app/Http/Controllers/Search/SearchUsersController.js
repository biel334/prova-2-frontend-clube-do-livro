import ElasticService from '../../../Services/ElasticService.js'
import respondError from '../../../../utils/respondError.js'
import { readPagination } from '../../../../utils/pagination.js'

/** GET /search/users?q=: busca no Elasticsearch (multi_match + fuzziness), no formato paginado */
export default async function SearchUsersController(request, response) {
    const pagination = readPagination(request.query)
    try {
        return response.json(await ElasticService.search(request.query.q, pagination))
    } catch (error) {
        return respondError(response, error)
    }
}
