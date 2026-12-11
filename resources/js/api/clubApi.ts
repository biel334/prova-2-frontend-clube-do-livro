import { createCrudApi } from "./createCrudApi"
import clientApi from "./_clientApi"
import type { Club, ClubCreate, ClubUpdate, Message } from "../types/models"

/** CRUD completo de /clubs, com a fábrica genérica */
export const clubApi = createCrudApi<Club, ClubCreate, ClubUpdate>("clubs")

/** GET /clubs/:id/messages: histórico da sala (só para quem participa) */
export const clubMessagesApi = async (clubId: number, signal?: AbortSignal): Promise<Message[]> => {
    const { data } = await clientApi.get<Message[]>(`/clubs/${clubId}/messages`, { signal })
    return data
}
