import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ElasticService from '../Services/ElasticService.js'

export default createTool({
    name: 'buscar_usuarios',
    description:
        'Busca leitores (usuários) do Clube do Livro pelo nome ou e-mail, com tolerância a erro de digitação (Elasticsearch). ' +
        'Use quando perguntarem se alguém está cadastrado, quem tem determinado nome ou o e-mail de alguém. ' +
        'NÃO use para listar clubes (use listar_clubes) nem para ler conversas (use ultimas_mensagens_do_clube). ' +
        'Devolve id, nome e e-mail; nunca devolve senha.',
    input: {
        termo: z.string().min(1).describe('Nome ou e-mail (ou parte dele) a procurar. Ex.: "ana", "silva", "teste@exemplo.com".'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantos resultados devolver (1 a 50). Padrão: 10.')
    },
    handle: async ({ termo, limite }) => {
        const result = await ElasticService.search(termo, { page: 1, limit: limite, offset: 0 })
        return { total: result.total, usuarios: result.data }
    }
})
