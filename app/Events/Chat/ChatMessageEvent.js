import { createEvent } from '../../../utils/event.js'
import { roomName } from '../../../utils/presence.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

/**
 * chat:message { roomId, text }: publica no exchange (todos da sala veem na hora) e despacha o SaveMessageJob
 * na fila save-message. O Event NÃO grava no banco: quem grava é o worker. Quem escreveu vem do token (socket.data).
 */
export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = String(payload?.text ?? '').trim().slice(0, 1000)

        if (!text || !socket.rooms.has(roomName(roomId))) {
            return
        }

        const message = {
            roomId,
            userId: socket.data.userId,
            name: socket.data.name,
            text,
            sentAt: Date.now()
        }

        await notify('chat:message', message)

        const { name, ...data } = message
        await SaveMessageJob.dispatch(data)
    }
})
