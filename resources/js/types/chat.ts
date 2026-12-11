import type { Message } from "./models"

export type OnlineUser = { id: number; name: string }

export type RoomPayload = { roomId: number }

/** O que o NAVEGADOR envia: os 3 Events. Nenhum payload diz quem é o usuário (vem do cookie, no handshake) */
export interface ClientToServerEvents {
    "chat:join": (payload: RoomPayload) => void
    "chat:message": (payload: RoomPayload & { text: string }) => void
    "chat:typing": (payload: RoomPayload) => void
}

/** O que o SERVIDOR entrega (o que voltou do exchange para a sala) */
export interface ServerToClientEvents {
    "chat:online": (payload: RoomPayload & { users: OnlineUser[] }) => void
    "chat:message": (payload: Message) => void
    "chat:typing": (payload: RoomPayload & { userId: number; name: string }) => void
    "chat:error": (payload: Partial<RoomPayload> & { message: string }) => void
}
