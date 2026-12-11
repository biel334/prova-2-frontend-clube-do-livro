import { createJob } from '../../utils/job.js'
import MessageService from '../Services/MessageService.js'

/** Fila save-message: grava no Postgres a mensagem que o Event chat:message já distribuiu */
export default createJob({
    name: 'SaveMessageJob',
    queue: 'save-message',
    handle: async ({ roomId, userId, text, sentAt }) => {
        const saved = await MessageService.save({ roomId, userId, text, sentAt })
        console.log(`Mensagem ${saved.id} do usuário ${userId} salva no clube ${roomId}`)
    }
})
