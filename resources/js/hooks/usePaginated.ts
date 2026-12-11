import { useState } from "react"
import { useAxios } from "./useAxios"
import type { Cached, CacheStatus, Paginated } from "../types/api"

type PageLoader<T> = (page: number, limit: number, signal: AbortSignal) => Promise<Cached<Paginated<T>>>

export type UsePaginatedResult<T> = {
    page: number
    items: T[]
    total: number
    hasNext: boolean
    hasPrevious: boolean
    cache: CacheStatus
    isLoading: boolean
    error: string
    goNext: () => void
    goPrevious: () => void
    refetch: () => void
}

/**
 * Hook genérico de listagem paginada: guarda a página atual e usa o useAxios<Cached<Paginated<T>>>.
 * O botão "Próxima" depende do campo next da resposta.
 */
export function usePaginated<T>(loadPage: PageLoader<T>, limit = 10): UsePaginatedResult<T> {
    const [page, setPage] = useState(1)
    const { data, error, isLoading, refetch } = useAxios<Cached<Paginated<T>>>(
        (signal) => loadPage(page, limit, signal),
        `${page}:${limit}`
    )

    const next = data?.result.next ?? null

    const goNext = () => {
        if (next === null) {
            return
        }
        setPage(next)
    }

    const goPrevious = () => setPage((current) => Math.max(1, current - 1))

    return {
        page,
        items: data?.result.data ?? [],
        total: data?.result.total ?? 0,
        hasNext: next !== null,
        hasPrevious: page > 1,
        cache: data?.cache ?? null,
        isLoading,
        error,
        goNext,
        goPrevious,
        refetch
    }
}
