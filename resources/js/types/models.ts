/**
 * Models: um tipo por entidade, com o que a API REALMENTE devolve.
 * Campo que pode ser null é T | null. Corpos de criação/edição são DERIVADOS (Omit, Pick, Partial).
 */

export type User = {
    id: number
    name: string
    email: string
    picture: string | null
    created_at: string
    updated_at: string
}

export const BOOK_STATUSES = ["quero-ler", "lendo", "lido"] as const
export type BookStatus = (typeof BOOK_STATUSES)[number]

export type Book = {
    id: number
    id_user: number
    title: string
    author: string
    year: number | null
    status: BookStatus
    created_at: string
    updated_at: string
}

export type Club = {
    id: number
    name: string
    description: string | null
    current_book: string | null
    created_at: string
    updated_at: string
    members_count?: number
}

export type Message = {
    id?: number
    roomId: number
    userId: number
    name: string
    text: string
    sentAt: number
}

/** Resultado da busca no Elasticsearch: só os campos indexados + a relevância */
export type UserSearchHit = Pick<User, "id" | "name" | "email"> & { score: number }

// ── Tipos derivados (nunca reescritos à mão) ──────────────────────────
type Timestamps = "created_at" | "updated_at"

export type UserCreate = Pick<User, "name" | "email"> & { password: string }
export type UserUpdate = Partial<Pick<User, "name" | "email">> & { password?: string }

export type BookCreate = Omit<Book, "id" | "id_user" | Timestamps>
export type BookUpdate = Partial<BookCreate>

export type ClubCreate = Omit<Club, "id" | "members_count" | Timestamps>
export type ClubUpdate = Partial<ClubCreate>
