import { createEvent } from '../../../utils/event.js'
import { roomName } from '../../../utils/presence.js'

/** chat:typing { roomId }: efêmero, não grava nada; avisa a sala que alguém está digitando (quem digita vem do token) */
export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)

        if (!socket.rooms.has(roomName(roomId))) {
            return
        }

        await notify('chat:typing', { roomId, userId: socket.data.userId, name: socket.data.name })
    }
})
