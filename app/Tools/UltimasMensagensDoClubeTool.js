import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import MessageService from '../Services/MessageService.js'
import ClubService from '../Services/ClubService.js'

export default createTool({
    name: 'ultimas_mensagens_do_clube',
    description:
        'Lê as mensagens mais recentes do chat de UM clube de leitura (autor, texto e horário), da mais antiga para a mais nova. ' +
        'Use quando perguntarem o que foi conversado num clube, o que alguém disse na sala ou para resumir a discussão. ' +
        'Precisa do id do clube: se só souber o nome, chame listar_clubes antes. ' +
        'NÃO use para listar clubes nem para buscar usuários.',
    input: {
        clube_id: z.number().int().positive().describe('Id do clube (veja em listar_clubes).'),
        limite: z.number().int().min(1).max(100).default(20).describe('Quantas mensagens devolver (1 a 100). Padrão: 20.')
    },
    handle: async ({ clube_id, limite }) => {
        const club = await ClubService.find(clube_id)
        const messages = await MessageService.latest(clube_id, limite)
        return {
            clube: club.name,
            mensagens: messages.map(({ name, text, sentAt }) => ({ autor: name, texto: text, enviada_em: new Date(sentAt).toISOString() }))
        }
    }
})
