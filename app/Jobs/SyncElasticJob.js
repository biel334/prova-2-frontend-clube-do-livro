import { createJob } from '../../utils/job.js'
import ElasticService from '../Services/ElasticService.js'

/**
 * Fila sync-elastic: o ÚNICO lugar que escreve no índice "users" do Elasticsearch.
 * Recebe só o id; o Service lê o estado atual no Postgres e faz index (existe) ou delete (não existe mais).
 */
export default createJob({
    name: 'SyncElasticJob',
    queue: 'sync-elastic',
    handle: async ({ id }) => {
        const result = await ElasticService.sync(id)
        console.log(`Usuário ${id} sincronizado no Elasticsearch: ${result}`)
    }
})
