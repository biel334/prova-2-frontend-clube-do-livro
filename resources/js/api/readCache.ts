import type { AxiosResponse } from "axios"
import type { CacheStatus } from "../types/api"

/** Lê o cabeçalho X-Cache (HIT/MISS) que a API manda nas listagens com cache */
export const readCache = (response: AxiosResponse): CacheStatus => {
    const header = String(response.headers["x-cache"] ?? "").toUpperCase()
    if (header === "HIT" || header === "MISS") {
        return header
    }
    return null
}
