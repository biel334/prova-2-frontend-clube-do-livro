import clientApi from "./_clientApi"
import type { Book, BookCreate, BookUpdate } from "../types/models"

/** /me/books: o dono nunca vai no corpo, vem do cookie */
export const listMyBooksApi = async (signal?: AbortSignal): Promise<Book[]> => {
    const { data } = await clientApi.get<Book[]>("/me/books", { signal })
    return data
}

export const createMyBookApi = async (body: BookCreate): Promise<Book> => {
    const { data } = await clientApi.post<Book>("/me/books", body)
    return data
}

export const updateMyBookApi = async (id: number, body: BookUpdate): Promise<Book> => {
    const { data } = await clientApi.put<Book>(`/me/books/${id}`, body)
    return data
}

export const deleteMyBookApi = async (id: number): Promise<void> => {
    await clientApi.delete(`/me/books/${id}`)
}
