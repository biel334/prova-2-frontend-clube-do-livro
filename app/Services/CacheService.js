import redis from '../../database/connections/redis.js'
import { cacheHits, cacheMisses } from '../../utils/metrics.js'
import CONSTANTS from '../../bootstrap/config.js'

const keyOf = (resource, suffix) => `cache:${resource}:${suffix}`

/**
 * Cache-aside no Redis. remember(): lê do Redis (HIT); se não achar (MISS), chama o loader (Postgres) e grava com TTL.
 * invalidate(): apaga todas as chaves da listagem afetada (todo POST, PUT e DELETE chama).
 * Se o Redis cair, a listagem continua funcionando direto do Postgres (MISS).
 */
const CacheService = {
    async remember(resource, suffix, loader, ttlSeconds = CONSTANTS.CACHE_TTL_SECONDS) {
        const key = keyOf(resource, suffix)
        const cached = await redis.get(key).catch(() => null)

        if (cached) {
            cacheHits.inc({ resource })
            return { value: JSON.parse(cached), cache: 'HIT' }
        }

        const value = await loader()
        await redis.set(key, JSON.stringify(value), ttlSeconds).catch((error) => console.error('Cache:', error.message))
        cacheMisses.inc({ resource })
        return { value, cache: 'MISS' }
    },

    async invalidate(resource) {
        await redis.delByPrefix(`cache:${resource}:`).catch((error) => console.error('Cache:', error.message))
    }
}

export default CacheService
