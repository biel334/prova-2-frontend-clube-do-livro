/** Nome da sala do Socket.IO para um clube */
export const roomName = (roomId) => `club:${roomId}`

/** Quem está online numa sala: os sockets que entraram nela, sem repetir o usuário (duas abas = uma pessoa) */
export async function onlineInRoom(namespace, roomId) {
    const sockets = await namespace.in(roomName(roomId)).fetchSockets()
    const users = new Map()
    for (const socket of sockets) {
        users.set(socket.data.userId, { id: socket.data.userId, name: socket.data.name })
    }
    return [...users.values()]
}
