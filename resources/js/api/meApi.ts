import clientApi from "./_clientApi"
import type { User, UserUpdate } from "../types/models"

/** API Contextual: nenhuma função recebe id de usuário. Quem é "me" é o cookie */
export const getMeApi = async (signal?: AbortSignal): Promise<User> => {
    const { data } = await clientApi.get<User>("/me", { signal })
    return data
}

export const updateMeApi = async (body: UserUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>("/me", body)
    return data
}

export const deleteMeApi = async (): Promise<void> => {
    await clientApi.delete("/me")
}
