import elastic from '../../database/connections/elastic.js'
import UserModel from '../Models/UserModel.js'
import { paginated } from '../../utils/pagination.js'
import ServiceError from '../../utils/ServiceError.js'

const INDEX = 'users'

/** O que vai para o índice: só o necessário para a busca. Senha NUNCA entra */
const toDocument = (user) => ({ id: user.id, name: user.name, email: user.email })

/**
 * Elasticsearch (índice "users"). Quem ESCREVE no índice é só o SyncElasticJob (worker da fila sync-elastic);
 * quem BUSCA é o SearchUsersController e a Tool buscar_usuarios. Mesmo Service, sem regra copiada.
 */
const ElasticService = {
    INDEX,

    /** Espelha o estado ATUAL do Postgres: existe → index; não existe mais → delete */
    async sync(id) {
        const user = await UserModel.findByPk(id)

        if (!user) {
            const { data } = await elastic.delete(`/${INDEX}/_doc/${id}`, { validateStatus: (status) => [200, 404].includes(status) })
            return data.result ?? 'not_found'
        }

        const { data } = await elastic.put(`/${INDEX}/_doc/${user.id}?refresh=true`, toDocument(user))
        return data.result
    },

    /** multi_match em name e email, tolerante a erro de digitação (fuzziness) */
    async search(q, { page, limit, offset }) {
        const term = String(q ?? '').trim()

        if (!term) {
            return paginated({ page, limit, total: 0, data: [] })
        }

        const { data, status } = await elastic.post(`/${INDEX}/_search`, {
            from: offset,
            size: limit,
            track_total_hits: true,
            query: {
                bool: {
                    should: [
                        { multi_match: { query: term, fields: ['name^2', 'email'], fuzziness: 'AUTO' } },
                        { multi_match: { query: term, fields: ['name', 'email'], type: 'phrase_prefix' } }
                    ],
                    minimum_should_match: 1
                }
            }
        }, { validateStatus: (code) => [200, 404, 503].includes(code) })

        // índice recém-criado pelo 1º SyncElasticJob ainda alocando o shard
        if (status === 503) {
            throw new ServiceError(503, 'Índice de busca ainda inicializando: tente de novo em alguns segundos')
        }

        if (status === 404) {
            return paginated({ page, limit, total: 0, data: [] })
        }

        const hits = data.hits.hits.map((hit) => ({ ...hit._source, id: Number(hit._id), score: hit._score }))
        return paginated({ page, limit, total: data.hits.total.value, data: hits })
    }
}

export default ElasticService
