import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import bootstrap from './bootstrap/app.js'
import loadEvents from './utils/loadEvents.js'
import rabbit from './database/connections/rabbit.js'
import { parseCookies } from './utils/cookies.js'
import { roomName, onlineInRoom } from './utils/presence.js'
import AuthService from './app/Services/AuthService.js'
import UserService from './app/Services/UserService.js'

/**
 * Entrypoint websocket. Unidade de execução: Event, em app/Events/<Domínio>.
 * Segura os túneis (Socket.IO) e DISTRIBUI: o Event publica no exchange fanout; cada servidor websocket tem
 * a sua fila dinâmica ligada a ele e entrega a cópia aos SEUS clientes, na sala certa.
 */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()
program
    .name('websocket')
    .option('--exchange <exchange>', 'Exchange fanout assinado por este servidor', 'notifications')
    .option('--port <port>', 'Porta do servidor (só na rede interna)', '3001')
    .parse(process.argv)

const { exchange, port } = program.opts()

const events = await loadEvents(path.join(__dirname, 'app', 'Events'))
console.log(`Events carregados: ${Object.keys(events).join(', ')}`)

await rabbit.connect()

const notify = (event, payload) => rabbit.notify(exchange, event, payload)

const httpServer = createServer()
const io = new Server(httpServer, { serveClient: false })

/** JWT no handshake, vindo do COOKIE: sem token válido a conexão nem abre. O cliente nunca diz quem ele é */
io.use(async (socket, next) => {
    try {
        const { auth_token: token } = parseCookies(socket.handshake.headers.cookie)
        const userId = AuthService.verify(token)
        const user = await UserService.findById(userId)
        socket.data.userId = user.id
        socket.data.name = user.name
        return next()
    } catch (error) {
        return next(new Error(error.message ?? 'Não autorizado'))
    }
})

io.on('connection', (socket) => {
    console.log(`Conectou: usuário ${socket.data.userId} (${socket.id})`)

    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error)
                socket.emit('chat:error', { message: 'Erro ao processar o evento' })
            })
        })
    }

    // Saiu: avisa as salas em que ele estava (a lista de online muda)
    socket.on('disconnecting', () => {
        const rooms = [...socket.rooms].filter((room) => room.startsWith('club:'))
        for (const room of rooms) {
            const roomId = Number(room.slice('club:'.length))
            setImmediate(async () => {
                const users = await onlineInRoom(io, roomId)
                await notify('chat:online', { roomId, users })
            })
        }
    })
})

/** A volta do exchange: a fila dinâmica deste servidor entrega à sala (só quem entrou nela recebe) */
await rabbit.subscribe(exchange, (event, payload) => {
    if (!payload?.roomId) {
        return
    }
    io.to(roomName(payload.roomId)).emit(event, payload)
})

const shutdown = async () => {
    io.close()
    await rabbit.close()
    process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

httpServer.listen(Number(port), () => console.log(`Websocket na porta ${port}, exchange "${exchange}"`))
