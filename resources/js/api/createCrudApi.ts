import clientApi from "./_clientApi"
import { readCache } from "./readCache"
import type { Cached, Paginated } from "../types/api"

/**
 * Peça genérica do grupo: uma fábrica de CRUD tipado. O mesmo código atende qualquer entidade paginada:
 * T é o Model, TCreate o corpo de criação e TUpdate o de edição (por padrão, Partial<TCreate>).
 */
export const createCrudApi = <T extends { id: number }, TCreate, TUpdate = Partial<TCreate>>(resource: string) => ({
    list: async (page: number, limit: number, signal?: AbortSignal): Promise<Cached<Paginated<T>>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit }, signal })
        return { result: response.data, cache: readCache(response) }
    },
    get: async (id: number, signal?: AbortSignal): Promise<T> => {
        const { data } = await clientApi.get<T>(`/${resource}/${id}`, { signal })
        return data
    },
    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },
    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})
