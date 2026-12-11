import { createCommand } from '../../utils/command.js'
import rabbit from '../../database/connections/rabbit.js'
import sequelize from '../../database/connections/sequelize.js'
import UserService from '../Services/UserService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'

/**
 * Lê os usuários do Postgres e despacha UM SyncElasticJob por registro na fila sync-elastic.
 * O Command NÃO indexa: quem escreve no Elasticsearch é o worker (sem ele no ar, o índice não muda).
 */
export default createCommand({
    name: 'reindex',
    description: 'Despacha um SyncElasticJob por usuário (o worker sync-elastic indexa no Elasticsearch)',
    handle: async () => {
        const ids = await UserService.allIds()

        for (const id of ids) {
            await SyncElasticJob.dispatch({ id })
        }

        console.log(`✓ ${ids.length} SyncElasticJob despachados na fila sync-elastic`)
        await rabbit.close()
        await sequelize.close()
    }
})
