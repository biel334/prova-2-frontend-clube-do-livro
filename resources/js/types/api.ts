/** Formato paginado da API: next é a próxima página ou null quando acabou */
export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

/** De onde veio a listagem: do Redis (HIT) ou do Postgres (MISS), pelo cabeçalho X-Cache */
export type CacheStatus = "HIT" | "MISS" | null

/** Uma resposta + o selo do cache */
export type Cached<T> = {
    result: T
    cache: CacheStatus
}

export type LoginBody = { email: string; password: string }

export type LoginResponse = { token: string; expiresIn: number }

export type ApiErrorBody = { error?: string }
