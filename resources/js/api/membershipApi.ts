import clientApi from "./_clientApi"
import type { Club } from "../types/models"

/** A N×N vista pelo usuário do cookie */
export const listMyClubsApi = async (signal?: AbortSignal): Promise<Club[]> => {
    const { data } = await clientApi.get<Club[]>("/me/clubs", { signal })
    return data
}

/** POST /me/clubs { clubIds }: associa a vários clubes de uma vez */
export const joinClubsApi = async (clubIds: number[]): Promise<Club[]> => {
    const { data } = await clientApi.post<Club[]>("/me/clubs", { clubIds })
    return data
}

/** DELETE /me/clubs/:id: desassocia */
export const leaveClubApi = async (clubId: number): Promise<void> => {
    await clientApi.delete(`/me/clubs/${clubId}`)
}
