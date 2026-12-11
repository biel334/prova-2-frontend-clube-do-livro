import clientApi from "./_clientApi"
import type { User } from "../types/models"

/** POST /me/picture (multipart/form-data, campo "image") */
export const uploadPictureApi = async (file: File): Promise<User> => {
    const form = new FormData()
    form.append("image", file)
    const { data } = await clientApi.post<User>("/me/picture", form)
    return data
}

/** GET /me/picture: a rota exige o cookie, então baixa como blob (o <img> usa URL.createObjectURL) */
export const getPictureApi = async (signal?: AbortSignal): Promise<Blob> => {
    const { data } = await clientApi.get<Blob>("/me/picture", { responseType: "blob", signal })
    return data
}
