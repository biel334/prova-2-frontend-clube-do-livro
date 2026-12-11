import type { CacheStatus } from "../types/api"

type PaginationProps = {
    page: number
    total: number
    hasPrevious: boolean
    hasNext: boolean
    isLoading: boolean
    onPrevious: () => void
    onNext: () => void
}

export function Pagination({ page, total, hasPrevious, hasNext, isLoading, onPrevious, onNext }: PaginationProps) {
    return (
        <div className="d-flex justify-content-between align-items-center mt-3">
            <small className="text-muted">Página {page} · {total} no total</small>
            <div className="btn-group">
                <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!hasPrevious || isLoading} onClick={onPrevious}>← Anterior</button>
                <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!hasNext || isLoading} onClick={onNext}>Próxima →</button>
            </div>
        </div>
    )
}

type CacheBadgeProps = { cache: CacheStatus }

/** O selo do cache: HIT (veio do Redis) ou MISS (veio do Postgres) */
export function CacheBadge({ cache }: CacheBadgeProps) {
    if (!cache) {
        return null
    }
    const isHit = cache === "HIT"
    return (
        <span className={`badge rounded-pill ${isHit ? "text-bg-success" : "text-bg-warning"}`} title={isHit ? "Resposta servida pelo Redis" : "Resposta veio do Postgres e foi gravada no Redis"}>
            X-Cache: {cache}
        </span>
    )
}
