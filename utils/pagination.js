/** Lê ?page= e ?limit= com limites seguros */
export function readPagination(query = {}, defaultLimit = 10) {
    const page = Math.max(1, Number(query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(query.limit) || defaultLimit))
    return { page, limit, offset: (page - 1) * limit }
}

/** O formato paginado da prova: { page, limit, total, next, data } */
export function paginated({ page, limit, total, data }) {
    const next = (page * limit < total) ? page + 1 : null
    return { page, limit, total, next, data }
}
