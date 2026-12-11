import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ClubService from '../Services/ClubService.js'

export default createTool({
    name: 'listar_clubes',
    description:
        'Lista os clubes de leitura (id, nome, descrição, livro do momento e quantidade de membros). ' +
        'Use quando perguntarem quais clubes existem, qual livro um clube está lendo, quantos membros tem, ' +
        'ou quando precisar descobrir o id de um clube antes de chamar ultimas_mensagens_do_clube. ' +
        'NÃO use para buscar pessoas (use buscar_usuarios). Só leitura.',
    input: {
        nome: z.string().optional().describe('Trecho do nome do clube para filtrar (sem diferenciar maiúsculas). Se omitido, traz todos.'),
        limite: z.number().int().min(1).max(50).default(20).describe('Quantos clubes devolver (1 a 50). Padrão: 20.')
    },
    handle: async ({ nome, limite }) => {
        const result = await ClubService.list({ page: 1, limit: limite, offset: 0, search: nome ?? '' })
        return { total: result.total, clubes: result.data }
    }
})
