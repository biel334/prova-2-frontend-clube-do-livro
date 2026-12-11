import { createEvent } from '../../../utils/event.js'
import { roomName, onlineInRoom } from '../../../utils/presence.js'
import ClubService from '../../Services/ClubService.js'

/**
 * chat:join { roomId }: entra na sala de um clube. Só entra quem tem a relação N×N (conferida pelo Service,
 * nunca pelo que o cliente afirma). Não grava nada: publica no exchange a lista de quem está online.
 */
export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)

        if (!Number.isInteger(roomId) || roomId <= 0) {
            return
        }

        const isMember = await ClubService.isMember(socket.data.userId, roomId)

        if (!isMember) {
            socket.emit('chat:error', { roomId, message: 'Você não participa deste clube: entre nele na tela "Participação" primeiro.' })
            return
        }

        // Uma sala por vez: sai das outras e avisa quem ficou lá
        const previousRooms = [...socket.rooms].filter((room) => room.startsWith('club:') && room !== roomName(roomId))
        for (const room of previousRooms) {
            socket.leave(room)
            const previousId = Number(room.slice('club:'.length))
            await notify('chat:online', { roomId: previousId, users: await onlineInRoom(socket.nsp, previousId) })
        }

        socket.join(roomName(roomId))

        await notify('chat:online', { roomId, users: await onlineInRoom(socket.nsp, roomId) })
    }
})
